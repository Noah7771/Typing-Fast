// types.ts (or within the component file)

export interface PlayerRank {
  rank: number; // 1 to 100
  username: string;
  wpm: number; // Words Per Minute (the score)
  photoUrl: string; // URL to the player's profile picture
  isCurrentPlayer: boolean; // To highlight the user's own score
}

interface AllPlayerScoreProps {
  wpm: string;
  time: string;
  userId: string;
  // **FIX 3: Add the document ID**
  id: string; 
}

import React, { useState, useEffect } from 'react';
import { PiXCircle, PiCrownSimple } from 'react-icons/pi'; // Using react-icons for a modern look
import { auth } from '../../Config/Firebase';

// --- Mock Data Generation ---
// Generate sample data for the top 100 players
// Generate sample data for the top players
const generateMockLeaderboard = (allPlayerScores: AllPlayerScoreProps[] | null): PlayerRank[] => {
  // **FIX 2: Handle empty array instead of returning undefined/void**
  if (!allPlayerScores || allPlayerScores.length === 0) return [];

  const mockData: PlayerRank[] = [];

  // Use forEach instead of map if you're not returning a new array from the map call
  allPlayerScores.forEach((player) => {
    // ... logic remains the same
    if (auth.currentUser?.uid === player.userId) {
      mockData.push({
        rank: 0,
        username: `You`,
        wpm: Number(player.wpm),
        photoUrl: 'https://via.placeholder.com/150/6366F1/FFFFFF?text=P1',
        isCurrentPlayer: true,
      });
    } else {
       mockData.push({
        rank: 0,
        username: `Other_Player`,
        wpm: Number(player.wpm),
        photoUrl: ``,
        isCurrentPlayer: false,
      });
    }
  });
  
  // 1. Sort by WPM (highest first)
  const sortedData = mockData.sort((a, b) => b.wpm - a.wpm);

  // 2. Assign ranks based on the sorted order and return
  return sortedData.map((player, index) => ({
    ...player,
    rank: index + 1,
  }));
};

// --- Component Props ---
interface RankPageProps {
  isOpen: boolean;
  onClose: () => void;
  // **FIX 1: Remove unused prop**
  allPlayerScores: AllPlayerScoreProps[];
}


const RankPage: React.FC<RankPageProps> = ({ isOpen, onClose, allPlayerScores }) => {
  // Generate the leaderboard whenever the WPM score changes or the component mounts
  const [leaderboard, setLeaderboard] = useState<PlayerRank[]>([]);

  useEffect(() => {
    setLeaderboard(generateMockLeaderboard(allPlayerScores));
  }, [allPlayerScores]);

  if (!isOpen) return null;

  return (
    // Outer Modal Container (Fixed overlay)
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm p-4 font-mono"
      onClick={onClose} // Close when clicking outside the modal content
    >
      
      {/* Inner Modal Card (The actual leaderboard content) */}
      <div 
        className="bg-gray-800 rounded-2xl shadow-2xl p-6 max-w-2xl w-full h-[90vh] flex flex-col transform transition-all duration-300 scale-100 border-2 border-indigo-600"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the content
      >
        
        {/* Header and Close Button */}
        <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
          <h2 className="text-3xl font-extrabold text-white uppercase tracking-wider flex items-center">
            <PiCrownSimple className="mr-3 text-yellow-400 text-4xl" />
            Global WPM Leaderboard
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 transition duration-150"
          >
            <PiXCircle className="text-4xl" />
          </button>
        </div>

        {/* Leaderboard Table Header */}
        <div className="flex text-lg font-bold text-indigo-400 uppercase tracking-widest bg-gray-700/50 p-3 rounded-t-lg sticky top-0 z-10">
          <div className="w-16 text-center">Rank</div>
          <div className="flex-1 ml-4">Player</div>
          <div className="w-24 text-right">WPM</div>
        </div>
        
        {/* Scrollable Player List */}
        <div className="overflow-y-auto mt-2 space-y-1 pr-2">
          {leaderboard.map((player, playerIndex) => (
            <div 
              key={playerIndex} 
              className={`
                flex items-center p-3 rounded-lg transition duration-100 ease-in-out 
                ${player.isCurrentPlayer 
                  ? 'bg-indigo-700/70 text-white font-extrabold shadow-lg border border-indigo-400 scale-[1.02]' 
                  : 'bg-gray-700 hover:bg-gray-600/70 text-gray-300'
                }
              `}
            >
              
              {/* Rank */}
              <div className="w-16 text-center text-xl">
                {player.rank <= 3 ? 
                  <span className={`text-2xl ${player.rank === 1 ? 'text-yellow-400' : player.rank === 2 ? 'text-gray-400' : 'text-amber-700'}`}>
                    #{player.rank}
                  </span>
                  : `#${player.rank}`}
              </div>
              
              {/* Player Info (Photo and Username) */}
              <div className="flex-1 flex items-center ml-4 space-x-4">
                <img
                  src={player.photoUrl}
                  alt={`${player.username}'s profile`}
                  className={`w-10 h-10 rounded-full object-cover ${player.isCurrentPlayer ? 'ring-2 ring-white' : 'ring-1 ring-gray-500'}`}
                />
                <span className="text-xl">{player.username}</span>
              </div>
              
              {/* WPM Score */}
              <div className="w-24 text-right text-3xl font-bold">
                {player.wpm}
              </div>
            </div>
          ))}
        </div>
        
      </div>
    </div>
  );
};

export default RankPage;