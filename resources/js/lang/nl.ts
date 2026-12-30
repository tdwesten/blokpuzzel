import { capitalize, dayName, plural } from '@/lib/blokpuzzel/text';
import type { BlockColor, FigureName } from '@/lib/blokpuzzel/types';

/*
 * The Dutch texts, and with that the type of the other languages: a missing text fails the type check.
 * Whole sentences only. A figure is there with its article ("de kat"), as the subject or after a verb.
 */

type Lines = [string, string];

const blocks = plural('nl', { one: 'blokje', other: 'blokjes' });
const figures = plural('nl', { one: 'figuur', other: 'figuren' });

/** "hij" for a de-word and "het" for a het-word. */
const pronoun = (fullName: string) =>
    fullName.startsWith('het ') ? 'het' : 'hij';

const colors: Record<BlockColor, string> = {
    red: 'Rood',
    orange: 'Oranje',
    yellow: 'Geel',
    green: 'Groen',
    mint: 'Mint',
    sky: 'Lichtblauw',
    blue: 'Blauw',
    purple: 'Paars',
    pink: 'Roze',
    white: 'Wit',
    navy: 'Donkerblauw',
};

const nl = {
    colors,
    colorTaken: (color: string, name: string) => `${color}, bezet door ${name}`,

    /** The fixed puzzles, by id. */
    figures: {
        huis: { name: 'Huis', fullName: 'het huis' },
        vis: { name: 'Vis', fullName: 'de vis' },
        raket: { name: 'Raket', fullName: 'de raket' },
        boot: { name: 'Boot', fullName: 'de boot' },
        robot: { name: 'Robot', fullName: 'de robot' },
        dino: { name: 'Dino', fullName: 'de dino' },
    } as Record<string, FigureName>,
    figureDone: ({ name }: FigureName) => `${name}, af`,
    figureNotDone: ({ name }: FigureName) => `${name}, nog niet af`,

    brand: {
        toStart: 'Blokpuzzel, naar het begin',
        sound: 'Geluid',
        language: 'Taal',
        languageNow: (name: string) => `Taal: ${name}`,
    },

    problems: {
        offline:
            'Het lukte niet. Kijk of je internet hebt en probeer het nog eens.',
        failed: 'Het lukte niet. Probeer het nog eens.',
    },

    reminder: {
        label: 'Seintjes',
        offer: 'Seintje bij een nieuwe puzzel',
        /** Where there is little room. */
        short: 'Seintje',
        on: 'Seintje staat aan',
        homeScreen:
            'Zet Blokpuzzel op je beginscherm: tik op Deel en dan op Zet op beginscherm.',
        blocked:
            'Je browser houdt meldingen tegen. Zet ze aan bij de instellingen van deze site.',
        install: 'Installeer Blokpuzzel',
    },

    home: {
        title: 'Elke dag een nieuwe puzzel',
        /** The big heading, on two lines. */
        headingNew: (figure: string): Lines => ['Bouw vandaag', figure],
        headingStarted: (figure: string): Lines => [
            'Maak vandaag',
            `${figure} af`,
        ],
        headingDone: (figure: string): Lines => [
            `Jouw ${figure.replace(/^(de|het) /, '')}`,
            'is af!',
        ],
        introNew: 'Elke dag een nieuwe puzzel van blokjes.',
        introStarted: (count: number, figure: string) =>
            `Nog ${blocks(count)}, dan is ${pronoun(figure)} klaar.`,
        introDone: 'Morgen staat er een nieuwe puzzel klaar.',
        start: 'Start',
        goOn: 'Ga verder',
        nextPuzzle: 'Volgende puzzel',
        freeBuilding: 'Vrij bouwen',
        haveCode: 'Ik heb een familiecode',
        toFamily: (family: string) => `Naar ${family}`,
        playsAs: (name: string) => `Je speelt mee als ${name}.`,
        towerGrows: 'Met elke puzzel van de dag groeit je toren.',
        freeToTry: 'Gratis te proberen, zonder account.',
        noDetails: 'Je hoeft geen naam of e-mailadres in te vullen.',
        kept: 'Je puzzels staan bewaard op dit apparaat.',
        ofToday: (figure: string) => `${capitalize(figure)} van vandaag`,
    },

    play: {
        build: (figure: string) => `Bouw ${figure}`,
        freeBuilding: 'Vrij bouwen',
        freeHelp: [
            'Kies een kleur en sleep de blokjes.',
            'Tik om te draaien of weg te halen.',
        ] as Lines,
        success: 'Gelukt!',
        isDone: (figure: string) => `${capitalize(figure)} is af.`,
        newTomorrow: 'Morgen staat er een nieuwe puzzel klaar.',
        allDone: 'Je hebt alle puzzels gemaakt!',
        onlyDailyLeft: 'Nu de puzzel van vandaag nog!',
        left: (count: number) => `Nog ${blocks(count)}.`,
        leftToday: (date: string, count: number) =>
            `${dayName(date)}, nog ${blocks(count)}.`,
        help: 'Sleep naar de juiste plek, tik om te draaien.',
        board: 'Speelveld',
        tray: 'Losse blokjes',
        turnBlock: (color: string) => `${color} blokje, draaien`,
        removeBlock: (color: string) => `${color} blokje, weghalen`,
        color: 'Kleur',
        eyes: 'Ogen',
        hint: 'Hint',
        again: 'Opnieuw',
        putBack: 'Zet terug',
        family: 'Familie',
        nextPuzzle: 'Volgende puzzel',
        dailyPuzzle: 'Puzzel van vandaag',
        goOnWith: (figure: string) => `Speel door met ${figure}`,
        startOver: 'Begin weer met het huis',
        menu: 'Puzzels',
        today: 'Vandaag',
        dailyDone: 'Puzzel van vandaag, af',
        free: 'Vrij',
    },

    finish: {
        label: 'Samen spelen of doorspelen',
        /** Who has the example towers. */
        examples: ['oma', 'jij', 'papa'] as [string, string, string],
        grown: 'Je toren is gegroeid!',
        seeHowHigh: 'Kijk hoe hoog hij nu is.',
        seeTowers: 'Bekijk de torens',
        whoIsHighest: 'Wie bouwt de hoogste toren?',
        explanation:
            'Elke dag een nieuwe puzzel, voor je hele familie dezelfde. Is hij af, dan groeit je toren.',
        withFamily: 'Speel met je familie',
        noDetails: 'Geen e-mail of wachtwoord nodig.',
    },

    create: {
        title: 'Begin je familie',
        figures: 'Jouw figuren',
        back: 'Terug naar de puzzel',
        built: (count: number): Lines => [
            `Je hebt al ${figures(count)} gebouwd`,
            count === 1
                ? 'Dat neem je mee naar je familie.'
                : 'Die neem je mee naar je familie.',
        ],
        builtToday: [
            'De puzzel van vandaag is al af',
            'Die is meteen het eerste blokje van je toren.',
        ] as Lines,
        builtNothing: [
            'Hier komen jouw figuren',
            'Wat je bouwt, blijft staan.',
        ] as Lines,
        intro: 'Geen e-mail en geen wachtwoord. Alleen een voornaam en een naam voor je familie.',
        name: 'Hoe heet jij?',
        nameFull: 'Een naam heeft hooguit 20 letters.',
        familyName: 'Hoe heet jullie familie?',
        familyNameFull: 'De naam van je familie heeft hooguit 30 letters.',
        block: 'Kies je blokje',
        busy: 'Code maken',
        submit: 'Maak familiecode',
        haveCode: 'Al een code?',
        fillIn: 'Vul hem in',
    },

    join: {
        title: 'Vul de code in',
        code: 'Jullie familiecode',
        withoutCode: 'Spelen zonder code',
        whereTitle: 'Waar vind je de code?',
        where: 'Iedereen in je familie ziet hem op het familiescherm.',
        /** How many of the three words are still to come. */
        wordsLeft: (count: number): string =>
            count === 3
                ? 'Drie woorden van drie letters.'
                : count === 2
                  ? 'Nog twee woorden van drie letters.'
                  : 'Nog één woord van drie letters.',
        thenWho: 'Daarna vragen we: wie ben jij?',
        checking: 'Even kijken',
        checkingHelp: 'We zoeken je familie op.',
        failed: [
            'Het lukte niet om de code na te kijken.',
            'Probeer het nog eens.',
        ] as Lines,
        retry: 'Probeer het nog eens',
        wrong: 'Deze code klopt niet',
        wrongHelp: [
            'Geeft niks, je verstaat zo een letter verkeerd.',
            'Tik op het potlood om een woord te wijzigen.',
        ] as Lines,
        change: 'Wijzig het woord',
        changeHelp: [
            'Vul drie letters in.',
            'Daarna kijken we of de code klopt.',
        ] as Lines,
        wait: 'Even wachten',
        waitHelp: 'Vraag intussen de code nog een keer na.',
        waitSoon: 'Dan lukt het straks vast.',
        retryAfterWait: 'Probeer het weer',
        pairsTitle: 'Deze letters klinken bijna hetzelfde',
        /** Easily misheard in this language. */
        pairs: ['BP', 'DT', 'MN', 'FV'],
        or: 'of',
        stuck: 'Lukt het niet?',
        stuckHelp: 'Vraag je familie om de link in plaats van de code.',
        eraseAll: 'Wis alle woorden',
        letters: 'Tik de letters aan, of typ ze',
        eraseLetter: 'Wis een letter',
        noDigit: 'Een cijfer past hier niet. Tik een letter aan.',
        noLetter: 'Dat past hier niet. Tik een letter aan.',
        word: (number: number, letters: string) =>
            `Woord ${number}: ${letters}`,
        wordEmpty: (number: number) => `Woord ${number}: nog leeg`,
        wordTurn: (number: number, letters: string) =>
            `Woord ${number}: ${letters}, nu aan de beurt`,
        wordEmptyTurn: (number: number) =>
            `Woord ${number}: nog leeg, nu aan de beurt`,
        changeWord: (word: string) => `Wijzig het woord ${word}`,
        keepWord: 'Laat het woord zo',
    },

    who: {
        title: 'Wie ben jij?',
        otherCode: 'Andere code',
        /** Around the name of the family, which is bold. */
        youAreAt: [
            'Je bent bij ',
            '. Speel je al mee? Tik op je eigen blokje.',
        ] as Lines,
        goOn: 'Dan ga je verder, ook op een nieuw apparaat.',
        iAm: (name: string) => `Ik ben ${name}`,
        you: 'Jij',
        yourBlock: (name: string, color: string) =>
            `Jouw blokje: ${name}, ${color.toLowerCase()}`,
        yourBlockNoName: (color: string) =>
            `Jouw blokje: nog zonder naam, ${color.toLowerCase()}`,
        full: 'Jullie huis is vol',
        fullHelp: [
            'Er passen zes blokjes in.',
            'Tik op je eigen blokje om mee te spelen.',
        ] as Lines,
        isNew: 'Ben je nieuw?',
        newHelp: 'Kies een naam en een kleur. Meer hoeft niet.',
        name: 'Je voornaam of bijnaam',
        nameFull: 'Een naam heeft hooguit 20 letters.',
        color: 'Kies een vrije kleur',
        otherColors: 'Laat andere kleuren zien',
        privacy: [
            'Je familie ziet alleen je naam en je toren.',
            'Geen e-mail, geen wachtwoord.',
        ] as Lines,
        submit: 'Doe mee',
    },

    code: {
        title: 'Jullie code',
        members: 'Wie er in de familie zit',
        you: 'jij',
        playsHere: 'speelt hier',
        full: 'Jullie huis is vol. Er passen zes blokjes in.',
        fallsIn: 'Vult iemand de code in, dan valt zijn blokje op zijn plek.',
        joined: (names: string, count: number) =>
            count === 1 ? `${names} doet mee.` : `${names} doen mee.`,
        passOn: 'Geef hem door. Wie hem invult, doet mee.',
        otherDevice: 'Met deze code speel je verder op een ander apparaat.',
        spelled: (words: string) => `Familiecode: ${words}`,
        copy: 'Kopieer link',
        copied: 'Gekopieerd',
        copyFailed: 'Kopiëren lukt hier niet. Dit is de link:',
        whatsApp: 'Stuur via WhatsApp',
        message: (link: string) =>
            `Doe je mee met Blokpuzzel? Elke dag bouwen we allemaal dezelfde puzzel. ${link}`,
        privacy:
            'Wie de code heeft, ziet jullie namen en torens en kan meespelen. Deel hem alleen met familie.',
        addHere: 'Speelt er nog iemand op dit apparaat?',
        firstName: 'Voornaam',
        nameFull: 'Een naam heeft hooguit 20 letters.',
        add: 'Voeg toe',
        always: 'De code staat altijd op jullie familiescherm.',
        toFamily: (family: string) => `Naar ${family}`,
    },

    show: {
        menu: 'Menu',
        play: 'Spelen',
        playLabel: 'Spelen, terug naar het spel',
        family: 'Familie',
        switchPlayer: (name: string) => `Jij bent ${name}, wissel van speler`,
        towers: 'Torens van deze week',
        tower: (name: string, count: number) =>
            count > 0
                ? `${name}, ${blocks(count)}`
                : `${name}, nog geen blokjes`,
        firstTower: (name: string, count: number) =>
            `Eerste: ${name}, ${blocks(count)}`,
        everyPuzzle: 'Elke puzzel van de dag is een blokje.',
        whoOnSunday: 'Wie heeft zondag de hoogste toren?',
        yoursOnSunday: 'Hoe hoog is je toren op zondag?',
        weekDone: 'De week is klaar.',
        lookHowHigh: 'Kijk eens hoe hoog je toren is!',
        highest: (names: string, count: number) =>
            count === 1
                ? `${names} heeft de hoogste toren!`
                : `${names} hebben de hoogste toren!`,
        shareCode: 'Deel code',
        tomorrow: 'Morgen',
        tomorrowAll: [
            'Morgen begint iedereen',
            'weer op 0, met een nieuwe puzzel.',
        ] as Lines,
        tomorrowAlone: [
            'Morgen begin je',
            'weer op 0, met een nieuwe puzzel.',
        ] as Lines,
        daily: 'Puzzel van vandaag',
        wellBuilt: (name: string) => `Goed gebouwd, ${name}!`,
        joinIn: (name: string) => `${name}, bouw je mee?`,
        newTomorrow: 'Morgen staat er een nieuwe puzzel klaar.',
        firstBlock: (figure: string) =>
            `${capitalize(figure)} is je eerste blokje van deze week.`,
        growsWith: (figure: string) => `Met ${figure} groeit je toren.`,
        goOn: 'Speel verder',
        build: (figure: string) => `Bouw ${figure}`,
        partyFor: (names: string) => `Feest voor ${names}`,
        /** On two lines. */
        hooray: (names: string): Lines => ['Hoera voor', `${names}!`],
        builtTogether: (count: number) =>
            `Samen bouwden jullie ${blocks(count)}.`,
        builtAlone: (count: number) => `Je bouwde deze week ${blocks(count)}.`,
    },
};

export type Texts = typeof nl;

export default nl;
