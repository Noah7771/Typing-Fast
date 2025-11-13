import { useEffect, useState } from 'react';
import { db, auth } from '../Config/Firebase';
import { getDocs, collection, addDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';

interface ScoreProp {
  id: string;
  race: number;
  wpm: number;
}

function ScorePopup() {
    const allscoresCollectionRef = collection(db, "scores");
    
    const [allscores, setAllScores] = useState<ScoreProp[] | null>(null);

    const [newWpm, setNewWpm] = useState<number>(10);
    const [newRace, setNewRace] = useState<number>(10);

    const [updateWpm, setUpdateWpm] = useState<number>(10);
    // const [updateRace, setUpdateRace] = useState<number>(10);

    const getAllScores = async () => {
            try {
                const data = await getDocs(allscoresCollectionRef);
                const scores = data.docs.map((doc) => ({
                    ...(doc.data() as { wpm: number, race: number}),
                    id: doc.id
                }));
                setAllScores(scores);
            } catch (error) {
                console.error("Error fetching scores:", error);
            }
        }


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.name === 'wpm') {
            setNewWpm(Number(e.target.value));
        } else {
            setNewRace(Number(e.target.value));
        }
    };

    const add = async () => {
        try {
            await addDoc(allscoresCollectionRef, { 
                wpm: newWpm, 
                race: newRace ,
                userId: auth.currentUser?.uid,
            });
            console.log("Document successfully written!");
            getAllScores();
            
        } catch (err) {
            console.error("Error adding document: ", err);
        }
    }

    const deleted = async (id: string) => {
        try {
            const scoreDoc = doc(db, "scores", id);
            await deleteDoc(scoreDoc);
            console.log("Document successfully deleted!");
            getAllScores();
            
        } catch (err) {
            console.error("Error deleted document: ", err);
        }
    }

    const update = async (id: string) => {
        try {
            const scoreDoc = doc(db, "scores", id);
            await updateDoc(scoreDoc, { wpm: updateWpm });
            console.log("Document successfully update!");
            getAllScores();
            
        } catch (err) {
            console.error("Error update document: ", err);
        }
    }

    const handleChangeUpdateWpm = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUpdateWpm(Number(e.target.value));
    };

    useEffect(() => {
        getAllScores();
    }, []);

    return (
        <>
            {allscores? 
            allscores.map((score) =>
                <div key={score.id}>
                    <p>Race: {score.race} seconds</p>
                    <p>WPM: {score.wpm}</p>
                    <br />
                    <label>delete section</label>
                    <br />
                    <button onClick={() => deleted(score.id)}>delete</button>
                    <br />
                    <br />
                    <label>update section</label>
                    <input type="text" placeholder='update wpm' value={updateWpm} onChange={handleChangeUpdateWpm} />
                    <br />
                    <button onClick={() => update(score.id)}>update Wpm</button>
                    <br />
                    <br />
                    <br />
                    <br />
                </div>
            ) :
            <div>Loading scores...</div>}
            
            <div>
                <label>wpm</label>
                <input placeholder='wpm' type="text" name="wpm" value={newWpm} onChange={handleChange}/>
                <br />
                <label>race</label>
                <input placeholder='race' type="text" name="race" value={newRace} onChange={handleChange}/>
                <br />
                <button onClick={add}>add</button>
            </div>

            {/* <button onClick={() => console.log(allscores)}>On Click</button> */}
        </>
    );
}

export default ScorePopup;