const wordList = [
    "Elephant",
    "Tiger",
    "Dolphin",
    "Panda",
    "Giraffe",
    "Penguin",
    "Kangaroo",
    "Cheetah",
    "Owl",
    "Zebra",
    "Elephant",
    "Tiger",
    "Dolphin",
    "Panda",
    "Giraffe",
    "Penguin",
    "Kangaroo",
    "Cheetah",
    "Owl",
    "Zebra",
    "Red",
    "Blue",
    "Green",
    "Yellow",
    "Purple",
    "a",
    "the",
    "and",
    "is",
    "in",
]

function pickRandomWords(amount: number): string[] {
    const selectedWords: string[] = [];

    for (let i = 0; i < amount; i++) {
        const randomIndex: number = Math.floor(Math.random() * wordList.length);

        selectedWords.push(wordList[randomIndex]);
    }

    return selectedWords;
}

interface CharacterStatus {
    char: string;
    status: 'active' | 'wait' | 'correct' | 'incorrect';
}

function getCharactersFromWords(amount: number): CharacterStatus[][] {
    const wordList = pickRandomWords(amount);
    
    return wordList.map((word, wordIndex) => {
        const characterObjects: CharacterStatus[] = word.split('').map((char, charIndex) => {
            return {
                char: char.toLowerCase(),
                status: wordIndex === 0 && charIndex === 0 ? 'active' : 'wait',
            };
        });

        if (wordIndex !== amount - 1) {
            characterObjects.push({
                char: ' ',
                status: 'wait',
            });
        }
        
        return characterObjects;
    });
}

export default getCharactersFromWords;
