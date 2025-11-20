import { useCallback, useEffect, useRef, useState } from "react";
import React from 'react'; // Redundant, but kept for clarity

import getCharactersFromWords from "./RandomWord";

import { addDoc, collection } from "firebase/firestore";
import { auth, db } from "../../Config/Firebase";

// --- CONSTANTS & INTERFACES ---

interface CharacterStatus {
    char: string;
    status: "correct" | "incorrect" | "active" | "wait";
}

const TIME_OPTIONS = [10, 30, 60];

// --- TIME SELECTOR POPUP COMPONENT ---

interface TimeSelectorPopupProps {
    isOpen: boolean;
    onSelectTime: (time: number) => void;
    onClose: () => void;
    currentTime: number; // Used for highlighting the active choice
}

const TimeSelectorPopup: React.FC<TimeSelectorPopupProps> = ({ 
    isOpen, 
    onSelectTime, 
    onClose,
    currentTime
}) => {
    if (!isOpen) {
        return null;
    }

    // Handle selection and close the modal
    const handleTimeClick = (time: number) => {
        onSelectTime(time);
        onClose();
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div 
                className="bg-gray-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full transform transition-all duration-300 scale-100 border-2 border-indigo-600"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-3xl font-extrabold text-white text-center mb-6 uppercase tracking-wider border-b border-gray-700 pb-3">
                    Select Test Duration
                </h2>

                <div className="flex flex-col space-y-3">
                    {TIME_OPTIONS.map((time) => {
                        const isActive = time === currentTime;
                        
                        return (
                            <button
                                key={time}
                                onClick={() => handleTimeClick(time)}
                                className={`
                                    w-full px-6 py-3 text-2xl font-semibold rounded-xl transition duration-200 border-2
                                    ${isActive 
                                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl'
                                        : 'bg-gray-700 text-gray-300 border-gray-700 hover:bg-gray-600 hover:text-white'
                                    }
                                `}
                            >
                                {time} Seconds
                            </button>
                        );
                    })}
                </div>

                <div className="mt-6 text-center">
                    <button 
                        className="text-sm text-gray-500 hover:text-indigo-400 transition duration-150"
                        onClick={onClose}
                    >
                        Close (ESC)
                    </button>
                </div>

            </div>
        </div>
    );
};

// --- STATS BAR COMPONENT ---

interface StatsBarProps {
    wpm: number;
    accuracy: number;
    timeRemaining: number;
    totalTime: number;
    testActive: boolean;
    // New prop to trigger the popup
    onSelectTimeClick: () => void;
}

const StatsBar: React.FC<StatsBarProps> = ({ 
    wpm, 
    accuracy, 
    timeRemaining, 
    totalTime,
    testActive,
    onSelectTimeClick // Destructure the new prop
}) => {
    const timePercentage = totalTime > 0 ? (timeRemaining / totalTime) * 100 : 0;
    const clampedTimePercentage = Math.max(0, timePercentage);

    const timeBarColor = clampedTimePercentage > 50 
        ? 'bg-green-500' 
        : clampedTimePercentage > 20 
        ? 'bg-yellow-500' 
        : 'bg-red-500'; 
    
    // Determine if the stats element should shrink/collapse
    const testActiveStatus = testActive ? 'scale-0 max-h-0 opacity-0' : 'scale-100 max-h-40 opacity-100';


    return (
        <div className="w-full max-w-4xl mt-4 px-6 py-4 bg-gray-800 rounded-xl shadow-lg border border-gray-700 flex flex-col space-y-4">
            
            {/* Top Row: WPM and Accuracy (Large Numbers) */}
            <div className={`
                flex justify-around items-center transition-all duration-500 overflow-hidden 
                ${testActiveStatus}
            `}>
                
                {/* WPM Display */}
                <div className="text-center">
                    <label className="block text-sm uppercase tracking-widest text-gray-500">WPM</label>
                    <span className="text-5xl font-black text-green-400">
                        {Math.round(wpm)}
                    </span>
                </div>
                
                {/* Separator */}
                <div className="w-px h-16 bg-gray-700"></div>

                {/* Accuracy Display */}
                <div className="text-center">
                    <label className="block text-sm uppercase tracking-widest text-gray-500">Accuracy</label>
                    <span className="text-5xl font-black text-yellow-400">
                        {Math.round(accuracy)}%
                    </span>
                </div>

                {/* Separator */}
                <div className="w-px h-16 bg-gray-700"></div>
                
                {/* Time Display (Now a clickable button when test is NOT active) */}
                <div className="text-center">
                    <label className="block text-sm uppercase tracking-widest text-gray-500">Time</label>
                    <button 
                        className="text-5xl font-black text-blue-400 focus:outline-none transition-colors duration-150 hover:text-blue-300"
                        onClick={onSelectTimeClick}
                        disabled={testActive} // Disable clicking while test is running
                    >
                        {totalTime}
                    </button>
                </div>
            </div>

            {/* Horizontal Rule */}
            <hr className="border-gray-700" />
            
            {/* Bottom Row: Time Remaining Bar */}
            <div>
                <label className="block text-sm uppercase tracking-widest text-gray-500 mb-2 text-center">
                    Time Remaining: <span className="text-white font-bold">{timeRemaining}s</span>
                </label>
                
                <div className="h-3 bg-gray-700 rounded-full overflow-hidden shadow-inner">
                    <div 
                        className={`h-full ${timeBarColor} transition-all ${testActive ? 'duration-100 ease-linear' : 'duration-300 ease-out'}`}
                        style={{ width: `${clampedTimePercentage}%` }}
                    >
                    </div>
                </div>
            </div>

        </div>
    );
};

// --- MAIN DISPLAY COMPONENT ---

function Display () {
    const playerScoresRef = collection(db, "scores");

    const wordsAmount: number = 20;
    const [words, setWords] = useState<CharacterStatus[][]>([]);

    const inputRef = useRef<HTMLInputElement>(null);
    const [inputValue, setInputValue] = useState<string>('');

    const [wordIndex, setWordIndex] = useState<number>(0);
    const [charIndex, setCharIndex] = useState<number>(0);
    const [totalChar, setTotalChar] = useState<number>(0);

    // Default to 60s for better initial experience
    const [defaultTime, setDefaultTime] = useState<number>(60);
    const [time, setTime] = useState<number>(defaultTime);
    const [isRunning, setIsRunning] = useState<boolean>(false);

    const [isTyping, setIsTyping] = useState<boolean>(false); // Not actively used but kept
    const [isFinish, setIsFinish] = useState<boolean>(false);
    const [wpm, setWpm] = useState<number>(0);
    const [accuracy, setAccuracy] = useState<number>(0);
    const [mistake, setMistake] = useState<number>(0);

    // State to control the visibility of the Time Selector Popup
    const [isTimeSelectorOpen, setIsTimeSelectorOpen] = useState<boolean>(false);

    const getCharClasses = (charObj: CharacterStatus): string => {
        let classes = 'text-3xl transition-colors duration-100 w-6 text-center'; 

        switch (charObj.status) {
            case 'active':
                classes += ' text-white bg-indigo-500/50 rounded-sm border-b-2 border-indigo-400 font-bold animate-pulse';
                break;
                
            case 'correct':
                classes += ' text-gray-50';
                break;
                
            case 'incorrect':
                classes += ' text-red-300 bg-red-800/80 underline underline-offset-4 decoration-red-500 decoration-wavy';
                break;
                
            case 'wait':
            default:
                classes += ' text-gray-600';
                break;
        }

        return classes;
    };

    const resetDisplayValue = () => {
        setTime(defaultTime); // Reset time to the current default
        setInputValue('');
        setWordIndex(0);
        setCharIndex(0);
        setIsFinish(false);
        setIsRunning(false); // Ensure timer stops
        setTotalChar(0);

        // get words
        const words = getCharactersFromWords(wordsAmount);
        setWords(words);

        // setup input
        inputRef.current?.focus();
    }
    
    // New handler for time selection from the popup
    const handleTimeSelect = (selectedTime: number) => {
        if (selectedTime !== defaultTime) {
            setDefaultTime(selectedTime);
            // After setting defaultTime, reset the test to apply the new time
            // We use useEffect below to catch the defaultTime change and perform the reset
        }
    };
    
    // Effect to handle time change and reset the test
    useEffect(() => {
        // Only run if defaultTime has a valid value
        if (defaultTime > 0) {
            resetDisplayValue();
        }
    }, [defaultTime]);


    const handleOnChangeInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        // typing test is finish
        if (isFinish) return;

        // write more than the word we have
        if (wordIndex >= words.length) return;
        setInputValue(event.target.value);
    }

    const handleOnKeuDownInput = (event: React.KeyboardEvent<HTMLInputElement>) => {
        // Note: The logic inside this function remains as it was provided.
        
        // typing test is finish and value is a-z
        if (isFinish || (event.key.length > 1 && event.key !== 'Backspace')) return;

        // finish the test before the time runout
        if (wordIndex === words.length - 1 && charIndex === words[wordIndex].length - 1) {
            setIsFinish(true);
        }

        if (event.key === 'Backspace') {
            // return if this is the first letter of the first word
            if (charIndex === 0 && wordIndex === 0) return;

            if (charIndex === 0 && wordIndex > 0) {
                const newWordIndex = wordIndex - 1;
                const newCharIndex = words[newWordIndex].length - 1;

                setWordIndex(newWordIndex);
                setCharIndex(newCharIndex);

                // update status
                setWords(preWords => {
                const newWords = [...preWords];

                // A. Update the FIRST character of the CURRENT word (wordIndex) to 'wait'
                const currentWordCopy = [...newWords[wordIndex]];
                const firstCharObj = { ...currentWordCopy[0], status: 'wait' as "correct" | "incorrect" | "active" | "wait" };
                currentWordCopy[0] = firstCharObj;
                newWords[wordIndex]  = currentWordCopy; // Assign back

                // B. Update the LAST character of the PREVIOUS word (newWordIndex) to 'active'
                const prevWordCopy = [...newWords[newWordIndex]];
                const lastCharObj = { ...prevWordCopy[newCharIndex], status: 'active' as "correct" | "incorrect" | "active" | "wait" };
                prevWordCopy[newCharIndex] = lastCharObj;
                newWords[newWordIndex] = prevWordCopy; // Assign back
                
                return newWords;
                });

                setTotalChar(preTotalChar => preTotalChar - 1);
                } else {
                // Calculate new char index
                const newCharIndex = charIndex - 1;
                
                setCharIndex(newCharIndex);

                // Update words state
                setWords(preWords => {
                    const newWords = [...preWords];
                    const currentWord = [...newWords[wordIndex]];

                    // A. Update the current character (charIndex) to 'wait' (The one you were on)
                    const charToWait = { ...currentWord[charIndex], status: 'wait'as "correct" | "incorrect" | "active" | "wait" };
                    currentWord[charIndex] = charToWait;

                    // B. Update the previous character (newCharIndex) to 'active' (The one you are moving to)
                    const charToActive = { ...currentWord[newCharIndex], status: 'active' as "correct" | "incorrect" | "active" | "wait" };
                    currentWord[newCharIndex] = charToActive;

                    newWords[wordIndex] = currentWord;
                    
                    return newWords;
                });
            }

        } else {
            if (charIndex + 1 === words[wordIndex].length) {
            setWordIndex(wordIndex + 1);
            setCharIndex(0);

            setWords(preWords => {
                const newWords = [...preWords];
                
                const currentWord = [...newWords[wordIndex]]; // Copy the current word array
                const lastCharObj = { ...currentWord[charIndex] }; // Copy the character object being typed

                if (event.key.toLowerCase() === lastCharObj.char) {
                    lastCharObj.status = 'correct';
                } else {
                    lastCharObj.status = 'incorrect';
                }
                
                currentWord[charIndex] = lastCharObj; // Assign the updated last character back to the current word copy
                newWords[wordIndex] = currentWord; // Assign the finalized current word array back to the state copy

                
                const nextWordIndex = wordIndex + 1;

                if (nextWordIndex < newWords.length) {
                    const nextWord = [...newWords[nextWordIndex]]; // Copy the next word array
                    const firstCharOfNextWord = { ...nextWord[0] }; // Copy the first character object

                    firstCharOfNextWord.status = 'active';
                    
                    nextWord[0] = firstCharOfNextWord; // Assign the updated character back to the next word copy
                    newWords[nextWordIndex] = nextWord; // Assign the activated next word array back to the state copy
                }

                return newWords; // Return the single, fully updated state array
            });
            } else {
                setCharIndex(charIndex + 1);

                // update charater
                setWords(preWords => {
                    const newWords = [...preWords];
                    
                    // correct or incorrect
                    const newWord = [...newWords[wordIndex]];
                    const currentCharObj = { ...newWord[charIndex] };
                    event.key.toLowerCase() === currentCharObj.char ? currentCharObj.status = 'correct' : currentCharObj.status = 'incorrect'; 
                    newWord[charIndex] = currentCharObj;

                    // active
                    const newActiveWord = [...newWords[wordIndex]];
                    const currentActiveCharObj = { ...newActiveWord[charIndex + 1] };
                    currentActiveCharObj.status = 'active'; 
                    newWord[charIndex + 1] = currentActiveCharObj;

                    newWords[wordIndex] = newWord;

                    return newWords;
                })
            }

            setTotalChar(preTotalChar => preTotalChar + 1);
        }
    }

    const onSubmitScore = async (currWpm: number) => {
        try {
            await addDoc(playerScoresRef, { 
                wpm: currWpm,
                race: defaultTime,
                userId: auth.currentUser?.uid
            });
            console.log('submit the score complete');
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        // get words
        const words = getCharactersFromWords(wordsAmount);
        setWords(words);

        // setup input
        inputRef.current?.focus();
    }, []); // Only run once on mount

    useEffect(() => {
        // set isRunning value of start timer to count down
        if (!isRunning && inputValue.length > 0) setIsRunning(true);
    }, [inputValue])

    useEffect(() => {
        if (isRunning) {
            const intervalId = window.setInterval(() => {
                setTime(preTime =>{
                    if (preTime <= 0) {
                        setIsRunning(false);
                        setIsFinish(true);
                        return 0; 
                    } else {
                        return preTime - 1
                    }
                });
            }, 1000);

            return () => {
                clearInterval(intervalId);
            };

        }
    }, [isRunning]);

    // listering ctrl + enter
    const handleKeyDownCTRLAndEnter = useCallback((event: KeyboardEvent) => {
        const isControlPressed = event.ctrlKey || event.metaKey; 
        
        const isEnterPressed = event.key === 'Enter';

        if (isControlPressed && isEnterPressed && isFinish) {
            event.preventDefault(); // Prevents default browser actions (like form submission)
            resetDisplayValue();
        }
    }, [isFinish]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDownCTRLAndEnter);

        return () => {
            document.removeEventListener('keydown', handleKeyDownCTRLAndEnter);
        };
    }, [handleKeyDownCTRLAndEnter]);

    useEffect(() => {
        if (isFinish) {
            let correctChar = 0;
            let inCorrectChar = 0;
            
            words.map(word => {
                word.map(char => {
                    if (char.status === 'correct') correctChar += 1;
                    else if (char.status === 'incorrect') inCorrectChar += 1;
                })
            })

            // calculate Wpm
            const wpm = (wordIndex / defaultTime) * 60;
            setWpm(Math.round(wpm));

            // calculate Accuracy
            const accuracy = (correctChar / totalChar) * 100;
            setAccuracy(Math.round(accuracy * 100) / 100);
            if (totalChar === 0) setAccuracy(0);

            // calculate Mistake
            setMistake(inCorrectChar);

            // -------- udpate scores to the db
            onSubmitScore(Math.round(wpm));
        }
    }, [isFinish, totalChar, defaultTime, wordIndex, words]) // Added dependencies

    return(
        <div className="h-150 min-h-screen bg-gray-900 text-gray-400 p-8 flex flex-col items-center justify-center font-mono">
            
            {/* Header/Stats Container */}
            <div className="flex justify-between items-center w-full max-w-4xl mb-4">
                <StatsBar 
                    wpm={wpm} 
                    accuracy={accuracy} 
                    timeRemaining={time}
                    totalTime={defaultTime}
                    testActive={isRunning}
                    // Connect the TimeSelector state
                    onSelectTimeClick={() => setIsTimeSelectorOpen(true)}
                />
            </div>

            {/* display (Typing Area) */}
            <div className="relative w-full max-w-4xl rounded-xl bg-gray-800/70 shadow-2xl flex flex-wrap content-start p-6 mb-8 overflow-hidden text-3xl leading-relaxed tracking-wider transition duration-300">
                {words.flatMap((word: CharacterStatus[], wordIndex: number) => (
                    word.map((charObj: CharacterStatus, charIndex: number) => (
                        <span 
                            key={`char-${wordIndex}-${charIndex}`}
                            className={getCharClasses(charObj)}
                        >
                            {charObj.char} 
                        </span>
                    ))
                ))}

                {/* input (Hidden but functional) */}
                <input 
                    type="text"
                    className="absolute opacity-0 left-0 top-0 w-full h-full cursor-pointer"
                    value={inputValue}
                    onChange={handleOnChangeInput}
                    onKeyDown={handleOnKeuDownInput}
                    ref={inputRef}
                />
            </div>

            {/* Time Selector Popup Component */}
            <TimeSelectorPopup
                isOpen={isTimeSelectorOpen}
                onSelectTime={handleTimeSelect}
                onClose={() => setIsTimeSelectorOpen(false)}
                currentTime={defaultTime}
            />

            {isFinish && (
                <>
                    {/* Results/Stats Popup Container */}
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
                        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-lg w-full transform transition-all duration-300 scale-100 border-2 border-indigo-600">
                            
                            <h2 className="text-4xl font-extrabold text-white text-center mb-6 uppercase tracking-wider">
                                Test Complete!
                            </h2>
                            
                            <div className="flex justify-around w-full space-x-4">
                                <div className="text-center p-4 bg-gray-700 rounded-xl flex-1 border-b-4 border-green-500">
                                    <label className="block text-sm uppercase tracking-widest text-gray-400 mb-1">WPM</label>
                                    <span className="text-6xl font-black text-green-400">{wpm}</span>
                                </div>
                                
                                <div className="text-center p-4 bg-gray-700 rounded-xl flex-1 border-b-4 border-yellow-500">
                                    <label className="block text-sm uppercase tracking-widest text-gray-400 mb-1">Accuracy</label>
                                    <span className="text-6xl font-black text-yellow-400">{accuracy}</span>
                                </div>
                                
                                <div className="text-center p-4 bg-gray-700 rounded-xl flex-1 border-b-4 border-red-500">
                                    <label className="block text-sm uppercase tracking-widest text-gray-400 mb-1">Mistakes</label>
                                    <span className="text-6xl font-black text-red-500">{mistake}</span>
                                </div>
                            </div>
                            
                            <div className="mt-8 text-center">
                                <button 
                                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-lg transition duration-200"
                                onClick={resetDisplayValue}
                                >
                                    Try Again
                                </button>
                            </div>

                            <span className="flex items-center justify-center mt-5 text-sm">CTRL + ENTER</span>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

export default Display;