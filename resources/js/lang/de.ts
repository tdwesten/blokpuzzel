import type { Texts } from '@/lang/nl';
import { capitalize, dayName, plural } from '@/lib/blokpuzzel/text';

/* Figures are only there in the nominative: "der Elefant" would be "den Elefanten" after "Baue". */

const blocks = plural('de', { one: 'Klötzchen', other: 'Klötzchen' });
const figures = plural('de', { one: 'Figur', other: 'Figuren' });

const de: Texts = {
    colors: {
        red: 'Rot',
        orange: 'Orange',
        yellow: 'Gelb',
        green: 'Grün',
        mint: 'Mint',
        sky: 'Hellblau',
        blue: 'Blau',
        purple: 'Lila',
        pink: 'Rosa',
        white: 'Weiß',
        navy: 'Dunkelblau',
    },
    colorTaken: (color, name) => `${color}, gehört schon ${name}`,

    figures: {
        huis: { name: 'Haus', fullName: 'das Haus' },
        vis: { name: 'Fisch', fullName: 'der Fisch' },
        raket: { name: 'Rakete', fullName: 'die Rakete' },
        boot: { name: 'Boot', fullName: 'das Boot' },
        robot: { name: 'Roboter', fullName: 'der Roboter' },
        dino: { name: 'Dino', fullName: 'der Dino' },
    },
    figureDone: ({ name }) => `${name}, fertig`,
    figureNotDone: ({ name }) => `${name}, noch nicht fertig`,

    brand: {
        toStart: 'Blokpuzzel, zum Anfang',
        sound: 'Ton',
        language: 'Sprache',
        languageNow: (name) => `Sprache: ${name}`,
    },

    problems: {
        offline:
            'Das hat nicht geklappt. Schau, ob du Internet hast, und versuch es noch mal.',
        failed: 'Das hat nicht geklappt. Versuch es noch mal.',
    },

    reminder: {
        label: 'Erinnerungen',
        offer: 'An neue Puzzles erinnern',
        short: 'Erinnern',
        on: 'Erinnerung ist an',
        homeScreen:
            'Leg Blokpuzzel auf deinen Home-Bildschirm: Tipp auf Teilen und dann auf Zum Home-Bildschirm.',
        blocked:
            'Dein Browser blockiert Mitteilungen. Schalte sie in den Einstellungen für diese Seite ein.',
        install: 'Blokpuzzel installieren',
    },

    home: {
        title: 'Jeden Tag ein neues Puzzle',
        headingNew: (figure) => ['Heute dran:', figure],
        headingStarted: (figure) => ['Weiter geht’s:', figure],
        headingDone: (figure) => ['Fertig ist', `${figure}!`],
        introNew: 'Jeden Tag ein neues Klötzchenpuzzle.',
        introStarted: (count) =>
            `Noch ${blocks(count)}, dann ist es geschafft.`,
        introDone: 'Morgen gibt es ein neues Puzzle.',
        start: 'Los geht’s',
        goOn: 'Weiterspielen',
        nextPuzzle: 'Nächstes Puzzle',
        freeBuilding: 'Frei bauen',
        haveCode: 'Ich habe einen Familiencode',
        toFamily: (family) => `Zu ${family}`,
        playsAs: (name) => `Du spielst als ${name}.`,
        towerGrows: 'Mit jedem Puzzle des Tages wächst dein Turm.',
        freeToTry: 'Kostenlos ausprobieren, ohne Konto.',
        noDetails: 'Du brauchst keinen Namen und keine E-Mail.',
        kept: 'Deine Puzzles sind hier gespeichert.',
        ofToday: (figure) => `Heute: ${figure}`,
    },

    play: {
        build: capitalize,
        freeBuilding: 'Frei bauen',
        freeHelp: [
            'Wähl eine Farbe und zieh die Klötzchen.',
            'Tipp zum Drehen oder Wegnehmen.',
        ],
        success: 'Geschafft!',
        isDone: (figure) => `${capitalize(figure)} ist fertig.`,
        newTomorrow: 'Morgen gibt es ein neues Puzzle.',
        allDone: 'Du hast alle Puzzles geschafft!',
        onlyDailyLeft: 'Jetzt nur noch das Puzzle von heute!',
        left: (count) => `Noch ${blocks(count)}.`,
        leftToday: (date, count) => `${dayName(date)}, noch ${blocks(count)}.`,
        help: 'Zieh die Klötzchen an ihren Platz, tipp zum Drehen.',
        board: 'Spielfeld',
        tray: 'Lose Klötzchen',
        turnBlock: (color) => `Klötzchen in ${color}, drehen`,
        removeBlock: (color) => `Klötzchen in ${color}, wegnehmen`,
        color: 'Farbe',
        eyes: 'Augen',
        hint: 'Tipp',
        again: 'Von vorn',
        putBack: 'Zurück',
        family: 'Familie',
        nextPuzzle: 'Nächstes Puzzle',
        dailyPuzzle: 'Puzzle von heute',
        goOnWith: (figure) => `Als Nächstes: ${figure}`,
        startOver: 'Wieder mit dem Haus anfangen',
        menu: 'Puzzles',
        today: 'Heute',
        dailyDone: 'Puzzle von heute, fertig',
        free: 'Frei',
    },

    finish: {
        label: 'Zusammen spielen oder weiterspielen',
        examples: ['Oma', 'du', 'Papa'],
        grown: 'Dein Turm ist gewachsen!',
        seeHowHigh: 'Schau, wie hoch er jetzt ist.',
        seeTowers: 'Türme ansehen',
        whoIsHighest: 'Wer baut am höchsten?',
        explanation:
            'Jeden Tag ein neues Puzzle, für deine ganze Familie dasselbe. Ist es fertig, wächst dein Turm.',
        withFamily: 'Mit der Familie spielen',
        noDetails: 'Ohne E-Mail und Passwort.',
    },

    create: {
        title: 'Leg deine Familie an',
        figures: 'Deine Figuren',
        back: 'Zurück zum Puzzle',
        built: (count) => [
            `Du hast schon ${figures(count)} gebaut`,
            count === 1
                ? 'Sie kommt mit in deine Familie.'
                : 'Sie kommen mit in deine Familie.',
        ],
        builtToday: [
            'Das Puzzle von heute ist schon fertig',
            'Damit hast du schon das erste Klötzchen für deinen Turm.',
        ],
        builtNothing: [
            'Hier kommen deine Figuren hin',
            'Was du baust, bleibt stehen.',
        ],
        intro: 'Keine E-Mail und kein Passwort. Nur ein Vorname und ein Name für deine Familie.',
        name: 'Wie heißt du?',
        nameFull: 'Ein Name hat höchstens 20 Buchstaben.',
        familyName: 'Wie heißt eure Familie?',
        familyNameFull: 'Der Name eurer Familie hat höchstens 30 Buchstaben.',
        block: 'Wähl dein Klötzchen',
        busy: 'Code wird erstellt',
        submit: 'Familiencode erstellen',
        haveCode: 'Schon einen Code?',
        fillIn: 'Hier eingeben',
    },

    join: {
        title: 'Gib den Code ein',
        code: 'Euer Familiencode',
        withoutCode: 'Ohne Code spielen',
        whereTitle: 'Wo steht der Code?',
        where: 'Alle in deiner Familie sehen ihn auf der Familienseite.',
        wordsLeft: (count) =>
            count === 3
                ? 'Drei Wörter mit drei Buchstaben.'
                : count === 2
                  ? 'Noch zwei Wörter mit drei Buchstaben.'
                  : 'Noch ein Wort mit drei Buchstaben.',
        thenWho: 'Danach fragen wir: Wer bist du?',
        checking: 'Einen Moment',
        checkingHelp: 'Wir suchen deine Familie.',
        failed: ['Wir konnten den Code nicht prüfen.', 'Versuch es noch mal.'],
        retry: 'Noch mal versuchen',
        wrong: 'Dieser Code stimmt nicht',
        wrongHelp: [
            'Macht nichts, man verhört sich leicht.',
            'Tipp auf den Stift, um ein Wort zu ändern.',
        ],
        change: 'Ändere das Wort',
        changeHelp: ['Gib drei Buchstaben ein.', 'Danach prüfen wir den Code.'],
        wait: 'Kurz warten',
        waitHelp: 'Frag so lange noch mal nach dem Code.',
        waitSoon: 'Dann klappt es bestimmt.',
        retryAfterWait: 'Noch mal versuchen',
        pairsTitle: 'Diese Buchstaben klingen fast gleich',
        pairs: ['BP', 'DT', 'MN', 'FS'],
        or: 'oder',
        stuck: 'Klappt es nicht?',
        stuckHelp: 'Frag deine Familie nach dem Link statt nach dem Code.',
        eraseAll: 'Alle Wörter löschen',
        letters: 'Tipp die Buchstaben an oder nimm die Tastatur',
        eraseLetter: 'Buchstaben löschen',
        noDigit: 'Eine Zahl passt hier nicht. Tipp auf einen Buchstaben.',
        noLetter: 'Das passt hier nicht. Tipp auf einen Buchstaben.',
        word: (number, letters) => `Wort ${number}: ${letters}`,
        wordEmpty: (number) => `Wort ${number}: noch leer`,
        wordTurn: (number, letters) =>
            `Wort ${number}: ${letters}, jetzt an der Reihe`,
        wordEmptyTurn: (number) =>
            `Wort ${number}: noch leer, jetzt an der Reihe`,
        changeWord: (word) => `Das Wort ${word} ändern`,
        keepWord: 'Das Wort so lassen',
    },

    who: {
        title: 'Wer bist du?',
        otherCode: 'Anderer Code',
        youAreAt: [
            'Du bist bei ',
            '. Spielst du schon mit? Tipp auf dein Klötzchen.',
        ],
        goOn: 'Dann geht es weiter, auch auf einem neuen Gerät.',
        iAm: (name) => `Ich bin ${name}`,
        you: 'Du',
        yourBlock: (name, color) => `Dein Klötzchen: ${name}, ${color}`,
        yourBlockNoName: (color) => `Dein Klötzchen: noch ohne Namen, ${color}`,
        full: 'Euer Haus ist voll',
        fullHelp: [
            'Es passen sechs Klötzchen hinein.',
            'Tipp auf dein Klötzchen, um mitzuspielen.',
        ],
        isNew: 'Bist du neu?',
        newHelp: 'Wähl einen Namen und eine Farbe. Mehr nicht.',
        name: 'Dein Vorname oder Spitzname',
        nameFull: 'Ein Name hat höchstens 20 Buchstaben.',
        color: 'Wähl eine freie Farbe',
        otherColors: 'Andere Farben zeigen',
        privacy: [
            'Deine Familie sieht nur deinen Namen und deinen Turm.',
            'Keine E-Mail, kein Passwort.',
        ],
        submit: 'Mitspielen',
    },

    code: {
        title: 'Euer Code',
        members: 'Wer zur Familie gehört',
        you: 'du',
        playsHere: 'spielt hier',
        full: 'Euer Haus ist voll. Es passen sechs Klötzchen hinein.',
        fallsIn:
            'Gibt jemand den Code ein, fällt das neue Klötzchen an seinen Platz.',
        joined: (names, count) =>
            count === 1 ? `${names} spielt mit.` : `${names} spielen mit.`,
        passOn: 'Gib ihn weiter. Wer ihn eingibt, spielt mit.',
        otherDevice:
            'Mit diesem Code spielst du auf einem anderen Gerät weiter.',
        spelled: (words) => `Familiencode: ${words}`,
        copy: 'Link kopieren',
        copied: 'Kopiert',
        copyFailed: 'Kopieren klappt hier nicht. Das ist der Link:',
        whatsApp: 'Per WhatsApp senden',
        message: (link) =>
            `Spielst du mit uns Blokpuzzel? Jeden Tag bauen wir alle dasselbe Puzzle. ${link}`,
        privacy:
            'Wer den Code hat, sieht eure Namen und Türme und kann mitspielen. Teil ihn nur mit der Familie.',
        addHere: 'Spielt noch jemand auf diesem Gerät?',
        firstName: 'Vorname',
        nameFull: 'Ein Name hat höchstens 20 Buchstaben.',
        add: 'Eintragen',
        always: 'Der Code steht immer auf eurer Familienseite.',
        toFamily: (family) => `Zu ${family}`,
    },

    show: {
        menu: 'Menü',
        play: 'Spielen',
        playLabel: 'Spielen, zurück zum Spiel',
        family: 'Familie',
        switchPlayer: (name) => `Du bist ${name}, Spieler wechseln`,
        towers: 'Türme dieser Woche',
        tower: (name, count) =>
            count > 0
                ? `${name}, ${blocks(count)}`
                : `${name}, noch keine Klötzchen`,
        firstTower: (name, count) => `Vorn: ${name}, ${blocks(count)}`,
        everyPuzzle: 'Jedes Puzzle des Tages ist ein Klötzchen.',
        whoOnSunday: 'Wer hat am Sonntag den höchsten Turm?',
        yoursOnSunday: 'Wie hoch ist dein Turm am Sonntag?',
        weekDone: 'Die Woche ist vorbei.',
        lookHowHigh: 'Schau mal, wie hoch dein Turm ist!',
        highest: (names, count) =>
            count === 1
                ? `${names} hat den höchsten Turm!`
                : `${names} haben den höchsten Turm!`,
        shareCode: 'Teilen',
        tomorrow: 'Morgen',
        tomorrowAll: [
            'Morgen fangen alle wieder',
            'bei 0 an, mit einem neuen Puzzle.',
        ],
        tomorrowAlone: [
            'Morgen fängst du wieder',
            'bei 0 an, mit einem neuen Puzzle.',
        ],
        daily: 'Puzzle von heute',
        wellBuilt: (name) => `Gut gebaut, ${name}!`,
        joinIn: (name) => `${name}, baust du mit?`,
        newTomorrow: 'Morgen gibt es ein neues Puzzle.',
        firstBlock: (figure) =>
            `${capitalize(figure)} ist dein erstes Klötzchen der Woche.`,
        growsWith: (figure) => `Heute: ${figure}. So wächst dein Turm.`,
        goOn: 'Weiterspielen',
        build: () => 'Jetzt bauen',
        partyFor: (names) => `Party für ${names}`,
        hooray: (names) => ['Hurra für', `${names}!`],
        builtTogether: (count) => `Zusammen habt ihr ${blocks(count)} gebaut.`,
        builtAlone: (count) => `Du hast diese Woche ${blocks(count)} gebaut.`,
    },
};

export default de;
