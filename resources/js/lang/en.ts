import type { Texts } from '@/lang/nl';
import { capitalize, dayName, plural } from '@/lib/blokpuzzel/text';

const blocks = plural('en', { one: 'block', other: 'blocks' });
const moreBlocks = plural('en', { one: 'more block', other: 'more blocks' });
const shapes = plural('en', { one: 'shape', other: 'shapes' });

const en: Texts = {
    colors: {
        red: 'Red',
        orange: 'Orange',
        yellow: 'Yellow',
        green: 'Green',
        mint: 'Mint',
        sky: 'Light blue',
        blue: 'Blue',
        purple: 'Purple',
        pink: 'Pink',
        white: 'White',
        navy: 'Dark blue',
    },
    colorTaken: (color, name) => `${color}, taken by ${name}`,

    figures: {
        huis: { name: 'House', fullName: 'the house' },
        vis: { name: 'Fish', fullName: 'the fish' },
        raket: { name: 'Rocket', fullName: 'the rocket' },
        boot: { name: 'Boat', fullName: 'the boat' },
        robot: { name: 'Robot', fullName: 'the robot' },
        dino: { name: 'Dino', fullName: 'the dino' },
    },
    figureDone: ({ name }) => `${name}, finished`,
    figureNotDone: ({ name }) => `${name}, not finished yet`,

    brand: {
        toStart: 'Blokpuzzel, back to the start',
        sound: 'Sound',
        language: 'Language',
        languageNow: (name) => `Language: ${name}`,
    },

    problems: {
        offline:
            'That didn’t work. Check your internet connection and try again.',
        failed: 'That didn’t work. Try again.',
    },

    reminder: {
        label: 'Reminders',
        offer: 'Remind me of new puzzles',
        short: 'Reminder',
        on: 'Reminder is on',
        homeScreen:
            'Put Blokpuzzel on your Home Screen: tap Share, then Add to Home Screen.',
        blocked:
            'Your browser is blocking notifications. Turn them on in the settings for this site.',
        install: 'Install Blokpuzzel',
    },

    home: {
        title: 'A new puzzle every day',
        headingNew: (figure) => [`Build ${figure}`, 'today'],
        headingStarted: (figure) => [`Finish ${figure}`, 'today'],
        headingDone: (figure) => [capitalize(figure), 'is finished!'],
        introNew: 'A new block puzzle every day.',
        introStarted: (count) => `Only ${moreBlocks(count)} to go.`,
        introDone: 'There will be a new puzzle tomorrow.',
        start: 'Start',
        goOn: 'Keep going',
        nextPuzzle: 'Next puzzle',
        freeBuilding: 'Free build',
        haveCode: 'I have a family code',
        toFamily: (family) => `Go to ${family}`,
        playsAs: (name) => `You are playing as ${name}.`,
        towerGrows: 'Your tower grows with every puzzle of the day.',
        freeToTry: 'Free to try, no account needed.',
        noDetails: 'No name or email address needed.',
        kept: 'Your puzzles are saved on this device.',
        ofToday: (figure) => `Today: ${figure}`,
    },

    play: {
        build: (figure) => `Build ${figure}`,
        freeBuilding: 'Free build',
        freeHelp: [
            'Choose a colour and drag the blocks.',
            'Tap to turn them or take them away.',
        ],
        success: 'You did it!',
        isDone: (figure) => `${capitalize(figure)} is finished.`,
        newTomorrow: 'There will be a new puzzle tomorrow.',
        allDone: 'You have finished all the puzzles!',
        onlyDailyLeft: 'Now just today’s puzzle!',
        left: (count) => `${capitalize(moreBlocks(count))} to go.`,
        leftToday: (date, count) => `${dayName(date)}, ${blocks(count)} to go.`,
        help: 'Drag to the right place, tap to turn.',
        board: 'Board',
        tray: 'Loose blocks',
        turnBlock: (color) => `${color} block, turn`,
        removeBlock: (color) => `${color} block, take away`,
        color: 'Colour',
        eyes: 'Eyes',
        hint: 'Hint',
        again: 'Restart',
        putBack: 'Undo',
        family: 'Family',
        nextPuzzle: 'Next puzzle',
        dailyPuzzle: 'Today’s puzzle',
        goOnWith: (figure) => `Carry on with ${figure}`,
        startOver: 'Start again with the house',
        menu: 'Puzzles',
        today: 'Today',
        dailyDone: 'Today’s puzzle, finished',
        free: 'Free build',
    },

    finish: {
        label: 'Play together or play on',
        examples: ['gran', 'you', 'dad'],
        grown: 'Your tower has grown!',
        seeHowHigh: 'See how tall it is now.',
        seeTowers: 'See the towers',
        whoIsHighest: 'Who will build the tallest tower?',
        explanation:
            'A new puzzle every day, the same one for your whole family. Finish it and your tower grows.',
        withFamily: 'Play with your family',
        noDetails: 'No email or password needed.',
    },

    create: {
        title: 'Start your family',
        figures: 'Your shapes',
        back: 'Back to the puzzle',
        built: (count) => [
            `You have built ${shapes(count)}`,
            count === 1
                ? 'It comes with you to your family.'
                : 'They come with you to your family.',
        ],
        builtToday: [
            'You have finished today’s puzzle',
            'It is the first block of your tower.',
        ],
        builtNothing: [
            'Your shapes will go here',
            'Everything you build stays here.',
        ],
        intro: 'No email and no password. Just a first name and a name for your family.',
        name: 'What is your name?',
        nameFull: 'A name can have up to 20 letters.',
        familyName: 'What is your family called?',
        familyNameFull: 'Your family’s name can have up to 30 letters.',
        block: 'Choose your block',
        busy: 'Making the code',
        submit: 'Make a family code',
        haveCode: 'Already have a code?',
        fillIn: 'Type it in',
    },

    join: {
        title: 'Type the code',
        code: 'Your family code',
        withoutCode: 'Play without a code',
        whereTitle: 'Where do you find the code?',
        where: 'Everyone in your family can see it on the family screen.',
        wordsLeft: (count) =>
            count === 3
                ? 'Three words of three letters.'
                : count === 2
                  ? 'Two more words of three letters.'
                  : 'One more word of three letters.',
        thenWho: 'Then we ask: who are you?',
        checking: 'Just a moment',
        checkingHelp: 'We are looking for your family.',
        failed: ['We couldn’t check the code.', 'Try again.'],
        retry: 'Try again',
        wrong: 'That code isn’t right',
        wrongHelp: [
            'Never mind, it’s easy to mishear a letter.',
            'Tap the pencil to change a word.',
        ],
        change: 'Change the word',
        changeHelp: ['Type three letters.', 'Then we check the code again.'],
        wait: 'Wait a moment',
        waitHelp: 'Ask for the code again in the meantime.',
        waitSoon: 'Then it should work.',
        retryAfterWait: 'Try again',
        pairsTitle: 'These letters sound almost the same',
        pairs: ['BP', 'DT', 'MN', 'FS'],
        or: 'or',
        stuck: 'Not working?',
        stuckHelp: 'Ask your family for the link instead of the code.',
        eraseAll: 'Clear all words',
        letters: 'Tap the letters, or type them',
        eraseLetter: 'Clear a letter',
        noDigit: 'Numbers don’t go here. Tap a letter.',
        noLetter: 'That doesn’t fit here. Tap a letter.',
        word: (number, letters) => `Word ${number}: ${letters}`,
        wordEmpty: (number) => `Word ${number}: still empty`,
        wordTurn: (number, letters) =>
            `Word ${number}: ${letters}, type this one now`,
        wordEmptyTurn: (number) =>
            `Word ${number}: still empty, type this one now`,
        changeWord: (word) => `Change the word ${word}`,
        keepWord: 'Leave the word as it is',
    },

    who: {
        title: 'Who are you?',
        otherCode: 'Use another code',
        youAreAt: ['You are with ', '. Already playing? Tap your own block.'],
        goOn: 'Then you carry on, even on a new device.',
        iAm: (name) => `I am ${name}`,
        you: 'You',
        yourBlock: (name, color) =>
            `Your block: ${name}, ${color.toLowerCase()}`,
        yourBlockNoName: (color) =>
            `Your block: no name yet, ${color.toLowerCase()}`,
        full: 'Your house is full',
        fullHelp: [
            'It has room for six blocks.',
            'Tap your own block to play.',
        ],
        isNew: 'Are you new?',
        newHelp: 'Choose a name and a colour. That is all.',
        name: 'Your first name or nickname',
        nameFull: 'A name can have up to 20 letters.',
        color: 'Choose a colour that’s left',
        otherColors: 'Show other colours',
        privacy: [
            'Your family only sees your name and your tower.',
            'No email, no password.',
        ],
        submit: 'Join in',
    },

    code: {
        title: 'Your code',
        members: 'Who is in the family',
        you: 'you',
        playsHere: 'plays here',
        full: 'Your house is full. It has room for six blocks.',
        fallsIn: 'When someone types the code, their block drops into place.',
        joined: (names, count) =>
            count === 1 ? `${names} has joined.` : `${names} have joined.`,
        passOn: 'Pass it on. Anyone who types it can join in.',
        otherDevice: 'Use this code to carry on playing on another device.',
        spelled: (words) => `Family code: ${words}`,
        copy: 'Copy link',
        copied: 'Copied',
        copyFailed: 'Copying doesn’t work here. This is the link:',
        whatsApp: 'Send on WhatsApp',
        message: (link) =>
            `Will you join us on Blokpuzzel? Every day we all build the same puzzle. ${link}`,
        privacy:
            'Anyone with the code can see your names and towers and join in. Only share it with family.',
        addHere: 'Is anyone else playing on this device?',
        firstName: 'First name',
        nameFull: 'A name can have up to 20 letters.',
        add: 'Add',
        always: 'The code is always on your family screen.',
        toFamily: (family) => `Go to ${family}`,
    },

    show: {
        menu: 'Menu',
        play: 'Play',
        playLabel: 'Play, back to the game',
        family: 'Family',
        switchPlayer: (name) => `You are ${name}, switch player`,
        towers: 'This week’s towers',
        tower: (name, count) =>
            count > 0 ? `${name}, ${blocks(count)}` : `${name}, no blocks yet`,
        firstTower: (name, count) => `First: ${name}, ${blocks(count)}`,
        everyPuzzle: 'Every daily puzzle is one block.',
        whoOnSunday: 'Who will have the tallest tower on Sunday?',
        yoursOnSunday: 'How tall will your tower be on Sunday?',
        weekDone: 'The week is over.',
        lookHowHigh: 'Look how tall your tower is!',
        highest: (names, count) =>
            count === 1
                ? `${names} has the tallest tower!`
                : `${names} have the tallest tower!`,
        shareCode: 'Share code',
        tomorrow: 'Tomorrow',
        tomorrowAll: [
            'Tomorrow everyone starts',
            'at 0 again, with a new puzzle.',
        ],
        tomorrowAlone: ['Tomorrow you start', 'at 0 again, with a new puzzle.'],
        daily: 'Today’s puzzle',
        wellBuilt: (name) => `Well built, ${name}!`,
        joinIn: (name) => `${name}, will you build too?`,
        newTomorrow: 'There will be a new puzzle tomorrow.',
        firstBlock: (figure) =>
            `${capitalize(figure)} is your first block this week.`,
        growsWith: (figure) => `Build ${figure} and your tower grows.`,
        goOn: 'Play on',
        build: (figure) => `Build ${figure}`,
        partyFor: (names) => `Party for ${names}`,
        hooray: (names) => ['Hooray for', `${names}!`],
        builtTogether: (count) => `Together you built ${blocks(count)}.`,
        builtAlone: (count) => `You built ${blocks(count)} this week.`,
    },
};

export default en;
