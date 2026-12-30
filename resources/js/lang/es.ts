import type { Texts } from '@/lang/nl';
import { capitalize, dayName, plural } from '@/lib/blokpuzzel/text';
import type { FigureName } from '@/lib/blokpuzzel/types';

const blocks = plural('es', { one: 'bloque', other: 'bloques' });
const figures = plural('es', { one: 'figura', other: 'figuras' });

const blocksLeft = (count: number) =>
    count === 1 ? `Falta ${blocks(count)}` : `Faltan ${blocks(count)}`;

const isFeminine = ({ fullName }: FigureName) => fullName.startsWith('la ');

const es: Texts = {
    colors: {
        red: 'Rojo',
        orange: 'Naranja',
        yellow: 'Amarillo',
        green: 'Verde',
        mint: 'Menta',
        sky: 'Azul claro',
        blue: 'Azul',
        purple: 'Morado',
        pink: 'Rosa',
        white: 'Blanco',
        navy: 'Azul oscuro',
    },
    colorTaken: (color, name) => `${color}, ya lo tiene ${name}`,

    figures: {
        huis: { name: 'Casa', fullName: 'la casa' },
        vis: { name: 'Pez', fullName: 'el pez' },
        raket: { name: 'Cohete', fullName: 'el cohete' },
        boot: { name: 'Barco', fullName: 'el barco' },
        robot: { name: 'Robot', fullName: 'el robot' },
        dino: { name: 'Dino', fullName: 'el dino' },
    },
    figureDone: (figure) =>
        isFeminine(figure)
            ? `${figure.name}, terminada`
            : `${figure.name}, terminado`,
    figureNotDone: (figure) => `${figure.name}, sin terminar`,

    brand: {
        toStart: 'Blokpuzzel, ir al inicio',
        sound: 'Sonido',
        language: 'Idioma',
        languageNow: (name) => `Idioma: ${name.toLowerCase()}`,
    },

    problems: {
        offline:
            'No ha funcionado. Mira si tienes internet e inténtalo otra vez.',
        failed: 'No ha funcionado. Inténtalo otra vez.',
    },

    reminder: {
        label: 'Avisos',
        offer: 'Avísame de cada puzle nuevo',
        short: 'Avísame',
        on: 'Aviso activado',
        homeScreen:
            'Pon Blokpuzzel en tu pantalla de inicio: toca Compartir y luego Añadir a pantalla de inicio.',
        blocked:
            'Tu navegador bloquea los avisos. Actívalos en los ajustes de este sitio.',
        install: 'Instalar Blokpuzzel',
    },

    home: {
        title: 'Un puzle nuevo cada día',
        headingNew: (figure) => ['Construye hoy', figure],
        headingStarted: (figure) => ['Termina hoy', figure],
        headingDone: (figure) => ['¡Has terminado', `${figure}!`],
        introNew: 'Cada día un puzle nuevo de bloques.',
        introStarted: (count) => `${blocksLeft(count)} para terminar.`,
        introDone: 'Mañana habrá un puzle nuevo.',
        start: 'Empezar',
        goOn: 'Seguir',
        nextPuzzle: 'Siguiente puzle',
        freeBuilding: 'Construcción libre',
        haveCode: 'Tengo un código familiar',
        toFamily: (family) => `Ir a ${family}`,
        playsAs: (name) => `Juegas como ${name}.`,
        towerGrows: 'Con cada puzle del día crece tu torre.',
        freeToTry: 'Pruébalo gratis, sin cuenta.',
        noDetails: 'No hace falta dar tu nombre ni tu correo.',
        kept: 'Tus puzles se guardan en este dispositivo.',
        ofToday: (figure) => `Hoy: ${figure}`,
    },

    play: {
        build: (figure) => `Construye ${figure}`,
        freeBuilding: 'Construcción libre',
        freeHelp: [
            'Elige un color y arrastra los bloques.',
            'Toca para girarlos o quitarlos.',
        ],
        success: '¡Muy bien!',
        isDone: (figure) => `Has terminado ${figure}.`,
        newTomorrow: 'Mañana habrá un puzle nuevo.',
        allDone: '¡Has hecho todos los puzles!',
        onlyDailyLeft: '¡Ya solo falta el puzle de hoy!',
        left: (count) => `${blocksLeft(count)}.`,
        leftToday: (date, count) => `${dayName(date)}. ${blocksLeft(count)}.`,
        help: 'Arrastra a su sitio, toca para girar.',
        board: 'Tablero',
        tray: 'Bloques sueltos',
        turnBlock: (color) => `Bloque ${color.toLowerCase()}, girar`,
        removeBlock: (color) => `Bloque ${color.toLowerCase()}, quitar`,
        color: 'Color',
        eyes: 'Ojos',
        hint: 'Pista',
        again: 'Reiniciar',
        putBack: 'Deshacer',
        family: 'Familia',
        nextPuzzle: 'Siguiente puzle',
        dailyPuzzle: 'Puzle de hoy',
        goOnWith: (figure) => `Seguir con ${figure}`,
        startOver: 'Empezar otra vez por la casa',
        menu: 'Puzles',
        today: 'Hoy',
        dailyDone: 'Puzle de hoy, terminado',
        free: 'Libre',
    },

    finish: {
        label: 'Jugar juntos o seguir jugando',
        examples: ['abuela', 'tú', 'papá'],
        grown: '¡Tu torre ha crecido!',
        seeHowHigh: 'Mira qué alta es ahora.',
        seeTowers: 'Ver las torres',
        whoIsHighest: '¿Quién hará la torre más alta?',
        explanation:
            'Cada día un puzle nuevo, el mismo para toda tu familia. Si lo terminas, tu torre crece.',
        withFamily: 'Jugar con tu familia',
        noDetails: 'Sin correo ni contraseña.',
    },

    create: {
        title: 'Crea tu familia',
        figures: 'Tus figuras',
        back: 'Volver al puzle',
        built: (count) => [
            `Ya has construido ${figures(count)}`,
            count === 1
                ? 'Se viene contigo a tu familia.'
                : 'Se vienen contigo a tu familia.',
        ],
        builtToday: [
            'Ya has terminado el puzle de hoy',
            'Es el primer bloque de tu torre.',
        ],
        builtNothing: [
            'Aquí irán tus figuras',
            'Lo que construyes se queda aquí.',
        ],
        intro: 'Sin correo ni contraseña. Solo tu nombre y otro para tu familia.',
        name: '¿Cómo te llamas?',
        nameFull: 'Un nombre puede tener hasta 20 letras.',
        familyName: '¿Cómo se llama vuestra familia?',
        familyNameFull: 'El nombre de la familia puede tener hasta 30 letras.',
        block: 'Elige tu bloque',
        busy: 'Creando el código',
        submit: 'Crear código familiar',
        haveCode: '¿Ya tienes un código?',
        fillIn: 'Escríbelo aquí',
    },

    join: {
        title: 'Escribe el código',
        code: 'Vuestro código familiar',
        withoutCode: 'Jugar sin código',
        whereTitle: '¿Dónde está el código?',
        where: 'Toda tu familia lo ve en la pantalla de la familia.',
        wordsLeft: (count) =>
            count === 3
                ? 'Tres palabras de tres letras.'
                : count === 2
                  ? 'Faltan dos palabras de tres letras.'
                  : 'Falta una palabra de tres letras.',
        thenWho: 'Después te preguntamos quién eres.',
        checking: 'Un momento',
        checkingHelp: 'Estamos buscando a tu familia.',
        failed: ['No hemos podido comprobar el código.', 'Inténtalo otra vez.'],
        retry: 'Probar otra vez',
        wrong: 'Ese código no está bien',
        wrongHelp: [
            'No pasa nada, es fácil confundir una letra.',
            'Toca el lápiz para cambiar una palabra.',
        ],
        change: 'Cambia la palabra',
        changeHelp: ['Escribe tres letras.', 'Después comprobamos el código.'],
        wait: 'Espera un poco',
        waitHelp: 'Mientras tanto, pide otra vez el código.',
        waitSoon: 'Seguro que luego funciona.',
        retryAfterWait: 'Probar otra vez',
        pairsTitle: 'Estas letras suenan casi igual',
        pairs: ['BV', 'BP', 'DT', 'MN'],
        or: 'o',
        stuck: '¿No funciona?',
        stuckHelp: 'Pide a tu familia el enlace en vez del código.',
        eraseAll: 'Borrar todo',
        letters: 'Toca las letras o escríbelas',
        eraseLetter: 'Borrar una letra',
        noDigit: 'Aquí no va un número. Toca una letra.',
        noLetter: 'Eso no va aquí. Toca una letra.',
        word: (number, letters) => `Palabra ${number}: ${letters}`,
        wordEmpty: (number) => `Palabra ${number}: vacía`,
        wordTurn: (number, letters) =>
            `Palabra ${number}: ${letters}, ahora toca esta`,
        wordEmptyTurn: (number) => `Palabra ${number}: vacía, ahora toca esta`,
        changeWord: (word) => `Cambiar la palabra ${word}`,
        keepWord: 'Dejar la palabra así',
    },

    who: {
        title: '¿Quién eres?',
        otherCode: 'Otro código',
        youAreAt: ['Estás en ', '. ¿Ya juegas aquí? Toca tu bloque.'],
        goOn: 'Así sigues jugando, también en otro dispositivo.',
        iAm: (name) => `Soy ${name}`,
        you: 'Tú',
        yourBlock: (name, color) =>
            `Tu bloque: ${name}, ${color.toLowerCase()}`,
        yourBlockNoName: (color) =>
            `Tu bloque: todavía sin nombre, ${color.toLowerCase()}`,
        full: 'Vuestra casa está llena',
        fullHelp: ['Caben seis bloques.', 'Toca tu bloque para jugar.'],
        isNew: '¿Es tu primera vez?',
        newHelp: 'Elige un nombre y un color. Nada más.',
        name: 'Tu nombre o apodo',
        nameFull: 'Un nombre puede tener hasta 20 letras.',
        color: 'Elige un color libre',
        otherColors: 'Ver otros colores',
        privacy: [
            'Tu familia solo ve tu nombre y tu torre.',
            'Sin correo ni contraseña.',
        ],
        submit: 'Jugar',
    },

    code: {
        title: 'Vuestro código',
        members: 'Quién está en la familia',
        you: 'tú',
        playsHere: 'juega aquí',
        full: 'Vuestra casa está llena. Caben seis bloques.',
        fallsIn: 'Si alguien escribe el código, su bloque cae en su sitio.',
        joined: (names, count) =>
            count === 1
                ? `${names} ya juega con vosotros.`
                : `${names} ya juegan con vosotros.`,
        passOn: 'Compártelo. Quien lo escriba podrá jugar.',
        otherDevice: 'Con este código sigues jugando en otro dispositivo.',
        spelled: (words) => `Código familiar: ${words}`,
        copy: 'Copiar enlace',
        copied: 'Copiado',
        copyFailed: 'Aquí no se puede copiar. Este es el enlace:',
        whatsApp: 'Enviar por WhatsApp',
        message: (link) =>
            `¿Juegas con nosotros a Blokpuzzel? Cada día construimos todos el mismo puzle. ${link}`,
        privacy:
            'Quien tiene el código ve vuestros nombres y torres y puede jugar. Compártelo solo con la familia.',
        addHere: '¿Juega alguien más en este dispositivo?',
        firstName: 'Nombre',
        nameFull: 'Un nombre puede tener hasta 20 letras.',
        add: 'Añadir',
        always: 'El código siempre está en la pantalla de la familia.',
        toFamily: (family) => `Ir a ${family}`,
    },

    show: {
        menu: 'Menú',
        play: 'Jugar',
        playLabel: 'Jugar, volver al juego',
        family: 'Familia',
        switchPlayer: (name) => `Eres ${name}, cambiar de jugador`,
        towers: 'Torres de esta semana',
        tower: (name, count) =>
            count > 0
                ? `${name}, ${blocks(count)}`
                : `${name}, todavía sin bloques`,
        firstTower: (name, count) => `En cabeza: ${name}, ${blocks(count)}`,
        everyPuzzle: 'Cada puzle del día es un bloque.',
        whoOnSunday: '¿Quién tendrá el domingo la torre más alta?',
        yoursOnSunday: '¿Qué altura tendrá tu torre el domingo?',
        weekDone: 'La semana ha terminado.',
        lookHowHigh: '¡Mira qué alta es tu torre!',
        highest: (names, count) =>
            count === 1
                ? `¡${names} tiene la torre más alta!`
                : `¡${names} tienen la torre más alta!`,
        shareCode: 'Compartir',
        tomorrow: 'Mañana',
        tomorrowAll: [
            'Mañana todos empezáis',
            'otra vez de 0, con un puzle nuevo.',
        ],
        tomorrowAlone: [
            'Mañana empiezas',
            'otra vez de 0, con un puzle nuevo.',
        ],
        daily: 'Puzle de hoy',
        wellBuilt: (name) => `¡Bien hecho, ${name}!`,
        joinIn: (name) => `${name}, ¿construyes tú también?`,
        newTomorrow: 'Mañana habrá un puzle nuevo.',
        firstBlock: (figure) =>
            `${capitalize(figure)} es tu primer bloque de esta semana.`,
        growsWith: (figure) => `Con ${figure} crece tu torre.`,
        goOn: 'Seguir jugando',
        build: (figure) => `Construye ${figure}`,
        partyFor: (names) => `Fiesta para ${names}`,
        hooray: (names) => ['¡Un hurra por', `${names}!`],
        builtTogether: (count) => `Entre todos habéis puesto ${blocks(count)}.`,
        builtAlone: (count) => `Esta semana has puesto ${blocks(count)}.`,
    },
};

export default es;
