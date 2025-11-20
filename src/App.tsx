import { useEffect, useState } from 'react';

import Display from './components/Display/Display';
import Auth from './components/Auth';
import RankPage from './components/RankPage/RankPage';
import Profile from './components/Profile/Profile';
import { collection, getDocs } from 'firebase/firestore';
import { auth, db } from './Config/Firebase';

interface AllPlayerScoreProps {
  wpm: string;
  time: string;
  userId: string;
  id: string; 
}

interface AllPlayerProfileProps {
  name: string;
  avater: string;
  userId: string;
}

interface UserProfileData {
  name: string;
  avatar: string;
  isProfileSet: boolean; // Flag to check if the user has completed the setup
}

// Initial state, checking Local Storage first for persistence
const getInitialProfile = (): UserProfileData => {
  // const savedProfile = localStorage.getItem('typingTestUserProfile');
  // if (savedProfile) {
  //   return JSON.parse(savedProfile);
  // }
  return { name: 'Guest', avatar: '👋', isProfileSet: false };
};

function App() {
  // all player scores
  const playerScoresRef = collection(db, "scores");
  const playerProfileRef = collection(db, "profile");
  const [allPlayerScores, setAllPlayerScores] = useState<AllPlayerScoreProps[] | null>(null);
  const [allPlayerProfile, setAllPlayerProfile] = useState<AllPlayerProfileProps[] | null>(null);

  const [isOpenRankPopup, setIsOpenRankPopup] = useState<boolean>(false);

  const handleOpenRankPopup = () => {
    setIsOpenRankPopup(!isOpenRankPopup);
  }

  const [isOpenProfilePopup, setIsOpenProfilePopup] = useState<boolean>(false);

  const handleOpenProfilePopup = () => {
    setIsOpenProfilePopup(!isOpenProfilePopup);
  }

  const [userProfile, setUserProfile] = useState<UserProfileData>(getInitialProfile);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(!userProfile.isProfileSet);

  const handleProfileSave = (name: string, avatar: string) => {
    // 1. Create the new profile object
    const newProfile: UserProfileData = {
        name: name,
        avatar: avatar,
        isProfileSet: true, // Mark profile as set
    };
    
    // 2. Update React State
    setUserProfile(newProfile);
    
    // 3. Save to Local Storage for Persistence
    try {
      localStorage.setItem('typingTestUserProfile', JSON.stringify(newProfile));
      console.log('Profile saved successfully!');
    } catch (e) {
      console.error('Failed to save profile to local storage:', e);
      // Handle local storage failure gracefully (e.g., alert the user)
    }
    
    // 4. Close the popup (This is also handled inside the popup component in the prior example)
    setIsSetupModalOpen(false); 
};

  useEffect(() => {
    // get all player scores
    const getPlayerScores = async () => {
      const data = await getDocs(playerScoresRef);
      const filterData = data.docs.map((doc) => ({
        ...(doc.data() as { wpm: string, time: string, userId: string }),
        id: doc.id,
      }))
      setAllPlayerScores(filterData);
    }    
    getPlayerScores()
  }, [])

  useEffect(() => {
      const getPlayerProfile = async () => {
      const data = await getDocs(playerProfileRef);
      const filterData = data.docs.map((doc) => ({
        ...(doc.data() as { name: string, avater: string, userId: string }),
        id: doc.id,
      }))
      setAllPlayerProfile(filterData);
    }  
    getPlayerProfile();

    setUserProfile(getInitialProfile);
  }, [auth.currentUser?.uid])

  // useEffect(() => {
  //   console.log(userProfile, isSetupModalOpen)
  // }, [userProfile, isSetupModalOpen])

  return(
    <div className='bg-gray-900 min-h-screen'>
      {/* <Auth/> */}
      <Display/>

      {/* isOpen, onClose, currentPlayerWPM  */}
      {/* <RankPage 
        isOpen={isOpenRankPopup} 
        onClose={handleOpenRankPopup}
        allPlayerScores={allPlayerScores} 
      />
      <button className="text-5xl text-white" onClick={handleOpenRankPopup}>open rank</button>

      <Profile isOpen={isOpenProfilePopup} onSave={handleProfileSave} onClose={handleOpenProfilePopup}/>
      <button className="text-5xl text-white" onClick={handleOpenProfilePopup}>open profile</button> */}
    </div>     
  )
}

export default App;