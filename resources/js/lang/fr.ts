import type { Texts } from '@/lang/nl';
import { capitalize, dayName, plural } from '@/lib/blokpuzzel/text';
import type { FigureName } from '@/lib/blokpuzzel/types';

const blocks = plural('fr', { one: 'bloc', other: 'blocs' });
const figures = plural('fr', { one: 'figure', other: 'figures' });

const isFeminine = ({ fullName }: Pick<FigureName, 'fullName'>) =>
    fullName.startsWith('la ');

/** "le chat" gives "Ton chat". After l’ the article does not tell, so then the sentence goes without. */
function headingDone(fullName: string): [string, string] {
    if (fullName.startsWith('le ')) {
        return [`Ton ${fullName.slice(3)}`, 'est fini\u00a0!'];
    }

    return isFeminine({ fullName })
        ? [`Ta ${fullName.slice(3)}`, 'est finie\u00a0!']
        : [`${capitalize(fullName)},`, 'c’est fini\u00a0!'];
}

function introStarted(count: number, fullName: string): string {
    if (fullName.startsWith('le ')) {
        return `Encore ${blocks(count)} et il est fini.`;
    }

    return isFeminine({ fullName })
        ? `Encore ${blocks(count)} et elle est finie.`
        : `Encore ${blocks(count)} et c’est fini.`;
}

const fr: Texts = {
    colors: {
        red: 'Rouge',
        orange: 'Orange',
        yellow: 'Jaune',
        green: 'Vert',
        mint: 'Menthe',
        sky: 'Bleu clair',
        blue: 'Bleu',
        purple: 'Violet',
        pink: 'Rose',
        white: 'Blanc',
        navy: 'Bleu foncé',
    },
    colorTaken: (color, name) => `${color}, déjà pris par ${name}`,

    figures: {
        huis: { name: 'Maison', fullName: 'la maison' },
        vis: { name: 'Poisson', fullName: 'le poisson' },
        raket: { name: 'Fusée', fullName: 'la fusée' },
        boot: { name: 'Bateau', fullName: 'le bateau' },
        robot: { name: 'Robot', fullName: 'le robot' },
        dino: { name: 'Dino', fullName: 'le dino' },
    },
    figureDone: (figure) =>
        isFeminine(figure)
            ? `${figure.name}, terminée`
            : `${figure.name}, terminé`,
    figureNotDone: (figure) =>
        isFeminine(figure)
            ? `${figure.name}, pas encore terminée`
            : `${figure.name}, pas encore terminé`,

    brand: {
        toStart: 'Blokpuzzel, retour au début',
        sound: 'Son',
        language: 'Langue',
        languageNow: (name) => `Langue\u00a0: ${name.toLowerCase()}`,
    },

    problems: {
        offline:
            'Ça n’a pas marché. Vérifie ta connexion internet et réessaie.',
        failed: 'Ça n’a pas marché. Réessaie.',
    },

    reminder: {
        label: 'Rappels',
        offer: 'Un rappel à chaque nouveau puzzle',
        short: 'Rappel',
        on: 'Rappel activé',
        homeScreen:
            'Mets Blokpuzzel sur ton écran d’accueil\u00a0: touche Partager, puis Sur l’écran d’accueil.',
        blocked:
            'Ton navigateur bloque les notifications. Active-les dans les réglages de ce site.',
        install: 'Installer Blokpuzzel',
    },

    home: {
        title: 'Un nouveau puzzle chaque jour',
        headingNew: (figure) => ['Construis', `${figure} du jour`],
        headingStarted: (figure) => ['Termine', `${figure} du jour`],
        headingDone,
        introNew: 'Un nouveau puzzle de blocs chaque jour.',
        introStarted,
        introDone: 'Un nouveau puzzle t’attend demain.',
        start: 'Commencer',
        goOn: 'Continuer',
        nextPuzzle: 'Puzzle suivant',
        freeBuilding: 'Construction libre',
        haveCode: 'J’ai un code famille',
        toFamily: (family) => `Voir ${family}`,
        playsAs: (name) => `Tu joues avec le nom ${name}.`,
        towerGrows: 'Ta tour grandit avec chaque puzzle du jour.',
        freeToTry: 'Essaie gratuitement, sans compte.',
        noDetails: 'Pas besoin de donner ton nom ni ton e-mail.',
        kept: 'Tes puzzles sont gardés sur cet appareil.',
        ofToday: (figure) => `${capitalize(figure)} du jour`,
    },

    play: {
        build: (figure) => `Construis ${figure}`,
        freeBuilding: 'Construction libre',
        freeHelp: [
            'Choisis une couleur et fais glisser les blocs.',
            'Touche-les pour les tourner ou les enlever.',
        ],
        success: 'Bravo\u00a0!',
        isDone: (figure) => `Tu as fini ${figure}.`,
        newTomorrow: 'Un nouveau puzzle t’attend demain.',
        allDone: 'Tu as fini tous les puzzles\u00a0!',
        onlyDailyLeft: 'Il ne reste que le puzzle du jour\u00a0!',
        left: (count) => `Encore ${blocks(count)}.`,
        leftToday: (date, count) =>
            `${dayName(date)}, encore ${blocks(count)}.`,
        help: 'Fais glisser les blocs au bon endroit, touche-les pour les tourner.',
        board: 'Plateau de jeu',
        tray: 'Blocs à placer',
        turnBlock: (color) => `Bloc ${color.toLowerCase()}, tourner`,
        removeBlock: (color) => `Bloc ${color.toLowerCase()}, enlever`,
        color: 'Couleur',
        eyes: 'Yeux',
        hint: 'Indice',
        again: 'Rejouer',
        putBack: 'Remettre',
        family: 'Famille',
        nextPuzzle: 'Puzzle suivant',
        dailyPuzzle: 'Puzzle du jour',
        goOnWith: (figure) => `Continuer avec ${figure}`,
        startOver: 'Recommencer par la maison',
        menu: 'Puzzles',
        today: 'Du jour',
        dailyDone: 'Puzzle du jour, terminé',
        free: 'Libre',
    },

    finish: {
        label: 'Jouer ensemble ou continuer',
        examples: ['mamie', 'toi', 'papa'],
        grown: 'Ta tour a grandi\u00a0!',
        seeHowHigh: 'Regarde comme elle est haute.',
        seeTowers: 'Voir les tours',
        whoIsHighest: 'Qui aura la plus haute tour\u00a0?',
        explanation:
            'Chaque jour un nouveau puzzle, le même pour toute ta famille. Quand tu l’as fini, ta tour grandit.',
        withFamily: 'Jouer avec ta famille',
        noDetails: 'Sans e-mail ni mot de passe.',
    },

    create: {
        title: 'Crée ta famille',
        figures: 'Tes figures',
        back: 'Retour au puzzle',
        built: (count) => [
            `Tu as déjà construit ${figures(count)}`,
            count === 1
                ? 'Elle vient avec toi dans ta famille.'
                : 'Elles viennent avec toi dans ta famille.',
        ],
        builtToday: [
            'Tu as déjà fini le puzzle du jour',
            'C’est le premier bloc de ta tour.',
        ],
        builtNothing: [
            'Ici, il y aura tes figures',
            'Tout ce que tu construis reste là.',
        ],
        intro: 'Sans e-mail ni mot de passe. Juste un prénom et un nom pour ta famille.',
        name: 'Comment tu t’appelles\u00a0?',
        nameFull: 'Un nom a 20 lettres au maximum.',
        familyName: 'Comment s’appelle ta famille\u00a0?',
        familyNameFull: 'Le nom de ta famille a 30 lettres au maximum.',
        block: 'Choisis ton bloc',
        busy: 'Création du code',
        submit: 'Créer le code famille',
        haveCode: 'Tu as déjà un code\u00a0?',
        fillIn: 'Tape-le ici',
    },

    join: {
        title: 'Tape le code',
        code: 'Votre code famille',
        withoutCode: 'Jouer sans code',
        whereTitle: 'Où trouver le code\u00a0?',
        where: 'Toute ta famille le voit sur l’écran de la famille.',
        wordsLeft: (count) =>
            count === 3
                ? 'Trois mots de trois lettres.'
                : count === 2
                  ? 'Encore deux mots de trois lettres.'
                  : 'Encore un mot de trois lettres.',
        thenWho: 'Ensuite, on te demande qui tu es.',
        checking: 'Un instant',
        checkingHelp: 'Nous cherchons ta famille.',
        failed: ['Nous n’avons pas pu vérifier le code.', 'Réessaie.'],
        retry: 'Réessayer',
        wrong: 'Ce code n’est pas bon',
        wrongHelp: [
            'Pas grave, on confond vite deux lettres.',
            'Touche le crayon pour changer un mot.',
        ],
        change: 'Change le mot',
        changeHelp: ['Tape trois lettres.', 'Ensuite, on vérifie le code.'],
        wait: 'Attends un peu',
        waitHelp: 'En attendant, redemande le code.',
        waitSoon: 'Ça marchera sûrement après.',
        retryAfterWait: 'Réessayer',
        pairsTitle: 'Ces lettres se prononcent presque pareil',
        pairs: ['BP', 'DT', 'MN', 'FS'],
        or: 'ou',
        stuck: 'Ça ne marche pas\u00a0?',
        stuckHelp: 'Demande le lien à ta famille au lieu du code.',
        eraseAll: 'Effacer tous les mots',
        letters: 'Touche les lettres ou tape-les',
        eraseLetter: 'Effacer une lettre',
        noDigit: 'Pas de chiffre ici. Touche une lettre.',
        noLetter: 'Ça ne va pas ici. Touche une lettre.',
        word: (number, letters) => `Mot ${number}\u00a0: ${letters}`,
        wordEmpty: (number) => `Mot ${number}\u00a0: encore vide`,
        wordTurn: (number, letters) =>
            `Mot ${number}\u00a0: ${letters}, à toi de le taper`,
        wordEmptyTurn: (number) =>
            `Mot ${number}\u00a0: encore vide, à toi de le taper`,
        changeWord: (word) => `Changer le mot ${word}`,
        keepWord: 'Laisser le mot comme ça',
    },

    who: {
        title: 'Qui es-tu\u00a0?',
        otherCode: 'Autre code',
        youAreAt: ['Voici ', '. Tu joues déjà ici\u00a0? Touche ton bloc.'],
        goOn: 'Tu continues ta partie, même sur un nouvel appareil.',
        iAm: (name) => `Je suis ${name}`,
        you: 'Toi',
        yourBlock: (name, color) =>
            `Ton bloc\u00a0: ${name}, ${color.toLowerCase()}`,
        yourBlockNoName: (color) =>
            `Ton bloc\u00a0: encore sans nom, ${color.toLowerCase()}`,
        full: 'Votre maison est pleine',
        fullHelp: [
            'Il y a de la place pour six blocs.',
            'Touche ton bloc pour jouer.',
        ],
        isNew: 'C’est ta première fois\u00a0?',
        newHelp: 'Choisis un nom et une couleur. C’est tout.',
        name: 'Ton prénom ou ton surnom',
        nameFull: 'Un nom a 20 lettres au maximum.',
        color: 'Choisis une couleur libre',
        otherColors: 'Voir d’autres couleurs',
        privacy: [
            'Ta famille voit seulement ton nom et ta tour.',
            'Sans e-mail ni mot de passe.',
        ],
        submit: 'Je joue aussi',
    },

    code: {
        title: 'Votre code',
        members: 'Qui est dans la famille',
        you: 'toi',
        playsHere: 'joue ici',
        full: 'Votre maison est pleine. Il y a de la place pour six blocs.',
        fallsIn: 'Quand quelqu’un tape le code, son bloc tombe à sa place.',
        joined: (names, count) =>
            count === 1
                ? `${names} joue avec vous.`
                : `${names} jouent avec vous.`,
        passOn: 'Partage-le. Avec ce code, on peut jouer avec vous.',
        otherDevice: 'Avec ce code, tu continues sur un autre appareil.',
        spelled: (words) => `Code famille\u00a0: ${words}`,
        copy: 'Copier le lien',
        copied: 'Lien copié',
        copyFailed: 'Impossible de copier ici. Voici le lien\u00a0:',
        whatsApp: 'Envoyer par WhatsApp',
        message: (link) =>
            `Tu joues avec nous à Blokpuzzel\u00a0? Chaque jour, nous construisons tous le même puzzle. ${link}`,
        privacy:
            'Avec le code, on voit vos noms et vos tours et on peut jouer. Partage-le seulement avec la famille.',
        addHere: 'Quelqu’un d’autre joue sur cet appareil\u00a0?',
        firstName: 'Prénom',
        nameFull: 'Un nom a 20 lettres au maximum.',
        add: 'Ajouter',
        always: 'Le code est toujours sur l’écran de votre famille.',
        toFamily: (family) => `Voir ${family}`,
    },

    show: {
        menu: 'Menu',
        play: 'Jouer',
        playLabel: 'Jouer, retour au jeu',
        family: 'Famille',
        switchPlayer: (name) => `Tu es ${name}, changer de joueur`,
        towers: 'Tours de cette semaine',
        tower: (name, count) =>
            count > 0
                ? `${name}, ${blocks(count)}`
                : `${name}, pas encore de blocs`,
        firstTower: (name, count) => `En tête\u00a0: ${name}, ${blocks(count)}`,
        everyPuzzle: 'Chaque puzzle du jour donne un bloc.',
        whoOnSunday: 'Qui aura la plus haute tour dimanche\u00a0?',
        yoursOnSunday: 'Quelle hauteur aura ta tour dimanche\u00a0?',
        weekDone: 'La semaine est finie.',
        lookHowHigh: 'Regarde comme ta tour est haute\u00a0!',
        highest: (names, count) =>
            count === 1
                ? `${names} a la plus haute tour\u00a0!`
                : `${names} ont la plus haute tour\u00a0!`,
        shareCode: 'Partager',
        tomorrow: 'Demain',
        tomorrowAll: [
            'Demain, tout le monde repart',
            'de 0, avec un nouveau puzzle.',
        ],
        tomorrowAlone: ['Demain, tu repars', 'de 0, avec un nouveau puzzle.'],
        daily: 'Puzzle du jour',
        wellBuilt: (name) => `Bien construit, ${name}\u00a0!`,
        joinIn: (name) => `${name}, tu construis aussi\u00a0?`,
        newTomorrow: 'Un nouveau puzzle t’attend demain.',
        firstBlock: (figure) =>
            `${capitalize(figure)}, c’est ton premier bloc de la semaine.`,
        growsWith: (figure) => `Avec ${figure}, ta tour grandit.`,
        goOn: 'Continuer',
        build: (figure) => `Construis ${figure}`,
        partyFor: (names) => `Fête pour ${names}`,
        hooray: (names) => ['Hourra pour', `${names}\u00a0!`],
        builtTogether: (count) =>
            `Ensemble, vous avez construit ${blocks(count)}.`,
        builtAlone: (count) =>
            `Tu as construit ${blocks(count)} cette semaine.`,
    },
};

export default fr;
