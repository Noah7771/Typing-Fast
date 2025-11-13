import { useState, useRef, useEffect } from 'react';

import Auth from './components/Auth';
import ScorePopup from './components/ScorePopup';

// import { MdTimer } from "react-icons/md";
// import { FiTarget } from "react-icons/fi";
// import { AiOutlineThunderbolt } from "react-icons/ai";
// import { auth } from './Config/Firebase';

function App() {
  interface CharaterProp {
    char: string;
    status: string;
  }

  const [texts] = useState<CharaterProp[]>([
    {char: 'c', status: 'active'},
    {char: 'a', status: 'wait'},
    {char: 't', status: 'wait'},
    {char: ' ', status: 'wait'},
    {char: 'd', status: 'wait'},
    {char: 'o', status: 'wait'},
    {char: 'g', status: 'wait'},
    {char: ' ', status: 'wait'},
    {char: 't', status: 'wait'},
    {char: 'r', status: 'wait'},
    {char: 'e', status: 'wait'},
    {char: 'e', status: 'wait'},
    {char: '.', status: 'wait'},
    
  ]);

  const [inputValue] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  // const [currCharaterIndex, setCurrCharaterIndex] = useState<number>(0);

  const [wpm, setWpm] = useState<number | undefined>(undefined);
  const [accuracy, setAccuracy] = useState<number | undefined>(undefined);
  const [mistakes, setMistakes] = useState<number | undefined>(undefined);
  const [time, setTime] = useState<number>(10);
  const [isFinish, setIsFinsh] = useState<boolean>(false);

  console.log(wpm, accuracy, mistakes);

  // const handleOnChangeInput = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   if (isFinish) return;

  //   if (texts.length === inputRef.current?.value.length) {
  //     setIsFinsh(true);
  //   }

  //   setInputValue(event.target.value);
  //   const index = currCharaterIndex;
  //   // const inputRefValue = inputRef.current?.value;
  //   const inputRefValue = event.target.value;

  //     setTexts(texts.map((char, i) => {
  //       let status = char.status;

  //       // current typing
  //       if (i === index) status = 'active';
  //       // wait
  //       else if (i - 1 === index) status = 'wait'
  //       // correct or not correct
  //       else if (inputRefValue && i + 1 === index) {
  //         if (inputRefValue[index - 1] === texts[index - 1].char) 
  //           status = 'correct';
  //         else 
  //           status = 'incorrect';           
  //       }
  //       return {
  //         ...char,
  //         status: status
  //       } 
  //     }))
  // }

  // const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
  //     if (
  //         event.key === 'Enter' && 
  //         (event.ctrlKey || event.metaKey)
  //       ) {
  //         event.preventDefault(); 
  //         reset();
  //       }

  //     if (isFinish) return;

  //   const pressedKey = event.key;
  //   const isAlphabetKey = /^[a-z]$/i.test(pressedKey);

  //   if (pressedKey === 'Backspace') {
  //     setCurrCharaterIndex(preCurrCharaterIndex => {
  //       const currentValue = preCurrCharaterIndex;

  //       if (currentValue <= 0) {
  //         return preCurrCharaterIndex;
  //       } else {
  //         return preCurrCharaterIndex - 1; 
  //       }
  //     });

  //   } else if (isAlphabetKey || pressedKey === ' ' || pressedKey === '.') {
  //     setCurrCharaterIndex(preCurrCharaterIndex => preCurrCharaterIndex + 1);
  //   }

  // };

  // const reset = () => {
  //   setCurrCharaterIndex(0);
  //   setWpm(0);
  //   setAccuracy(0);
  //   setMistakes(0);
  //   setTime(10);
  //   setIsFinsh(false);
  //   setInputValue('');
  //   setTexts([
  //   {char: 'c', status: 'active'},
  //   {char: 'a', status: 'wait'},
  //   {char: 't', status: 'wait'},
  //   {char: ' ', status: 'wait'},
  //   {char: 'd', status: 'wait'},
  //   {char: 'o', status: 'wait'},
  //   {char: 'g', status: 'wait'},
  //   {char: ' ', status: 'wait'},
  //   {char: 't', status: 'wait'},
  //   {char: 'r', status: 'wait'},
  //   {char: 'e', status: 'wait'},
  //   {char: 'e', status: 'wait'},
  //   {char: '.', status: 'wait'},
    
  // ])
  // }
  
  // ref input
  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();

    // calculate wpm, accuracy, mistakes
    if (!isFinish) {
      setWpm(undefined);
      setAccuracy(undefined);
      setMistakes(undefined);
      return;
    };

    const words = inputValue.length;
    const timeInSeconds = 10 - time;

    const timeInMinutes = timeInSeconds / 60;
    const totalStandardWords = words / 5;

    setWpm(Math.floor(totalStandardWords / timeInMinutes));

    let countCorrect: number = 0;
    let countInCorrect: number = 0;
    texts.map((char => {
      if (char.status === 'correct') countCorrect += 1;
      else if (char.status === 'incorrect') countInCorrect += 1; 
    }))
    setAccuracy(Math.floor(countCorrect / words * 100));
    setMistakes(countInCorrect);
  }, [isFinish]);

  // timer
  useEffect(() => {
    if (time <= 0 || isFinish) {
      setIsFinsh(true);
      setTime(0);
      return;
    }

    const intervalId = setInterval(() => {
      setTime(pretime => pretime - 0.1);
    }, 100);

    return () => clearInterval(intervalId);
  }, [time]);

  return(
    <>
      <Auth/>
      <ScorePopup/>
      
    
     {/* <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 font-inter text-white font-sans ">

    <div className="relative w-full max-w-4xl bg-gray-800 p-8 md:p-12 rounded-xl shadow-2xl space-y-8">
      <div className="flex justify-between items-center">
        <div className="
        w-[30%] h-30 bg-gray-700/50 pl-5 rounded-lg flex items-center text-[20px] space-x-3
        
        ">
            <div className="relative p-3 bg-gray-500 rounded-xl
            after:content-['']
            after:absolute
            after:top-0
            after:left-0
            after:w-full
            after:h-full
          after:bg-cyan-600/50 
            after:rounded-xl
           ">
            <AiOutlineThunderbolt/>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400">WPM</span>
            <span>{wpm === undefined  ? '--|--' : wpm}</span>
          </div>

        </div>
        <div className="w-[30%] h-30 bg-gray-700/50 pl-5 rounded-lg flex items-center text-[20px] space-x-3">
          <div className="relative p-3 bg-gray-500 rounded-xl
          after:content-['']
            after:absolute
            after:top-0
            after:left-0
            after:w-full
            after:h-full
          after:bg-orange-600/50 
            after:rounded-xl
          ">
            <FiTarget/>
          </div>
          
          <div className="flex flex-col">
            <span className="text-gray-400">Accuracy</span>
            <span>{accuracy === undefined ? '--|--' : accuracy}</span>
          </div>

        </div>
        <div className="w-[30%] h-30 bg-gray-700/50 pl-5 rounded-lg flex items-center text-[20px] space-x-3">
          <div className="relative p-3 bg-gray-500 rounded-xl
          after:content-['']
            after:absolute
            after:top-0
            after:left-0
            after:w-full
            after:h-full
          after:bg-green-600/50 
            after:rounded-xl
          ">
            <MdTimer/>
          </div>
          
          <div className="flex flex-col">
            <span className="text-gray-400">Time</span>
            <span>{time === undefined ? '--|--' : time}</span>
          </div>
        </div>
      </div>

      <div className="w-full bg-gray-700/50 p-10 flex rounded-lg leading-relaxed cursor-text">
        {texts.map((letter, i) => {
          let className = '';

          if (letter.status === 'active') className = 'text-white';
          else if (letter.status === 'wait') className = 'text-gray-500';
          else if (letter.status === 'correct') className = 'text-green-500 bg-green-500/10';
          else if (letter.status === 'incorrect') className = 'text-red-500 bg-red-500/10';
          return(
            <span 
              className={`${className} w-8 h-12 flex justify-center items-center text-[20px] mr-1 rounded-sm transition-colors duration-50`}
              key={i}
            >
              {letter.char}
            </span>
          )
        })}
      </div>

    <input 
        type="text"
        className="bg-gray-700/50 p-5 w-full rounded-b-lg"
        value={inputValue}
        onChange={handleOnChangeInput}
        onKeyDown={handleKeyDown}
        ref={inputRef}
      />

      <div className="w-full flex justify-center items-center text-sm text-gray-500">
      <span>CTRL + Enter</span>

      </div>
      </div>
      </div> */}
    </>
  )
}

export default App;