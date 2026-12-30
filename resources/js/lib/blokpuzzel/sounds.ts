import { useSyncExternalStore } from 'react';

/** The sounds of little wooden and plastic blocks, all in C, so quick play sounds like a tune. */
export type Sound =
    | 'pickUp'
    | 'turn'
    | 'place'
    | 'back'
    | 'hint'
    | 'restart'
    | 'win'
    | 'land'
    | 'party'
    | 'letter'
    | 'codeRight'
    | 'codeWrong';

type Voice = {
    /** A block on a block, a small bell, or something soft and low. */
    kind: 'block' | 'bell' | 'soft';
    /** Seconds from the start of the sound. */
    at: number;
    /** 60 is the middle C, 12 more is an octave higher. */
    note: number;
    volume: number;
    length: number;
};

const voice =
    (kind: Voice['kind'], volume: number, length: number) =>
    (at: number, note: number): Voice => ({ kind, at, note, volume, length });

const tick = voice('block', 0.4, 0.08);
const click = voice('block', 0.7, 0.22);
const bell = voice('bell', 0.4, 0.4);
const chime = voice('bell', 0.35, 0.65);
const bop = voice('soft', 0.6, 0.16);

/** Without the notes that can clash. */
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];

/** Up the scale, so that the last step is always the high C. */
export const climb = (step: number, last: number): number =>
    SCALE[Math.max(0, SCALE.length - 1 - Math.max(0, last - step))];

/** The hops land at 0.65 and 1.15 seconds, see --animate-cheer. */
const WIN: Voice[] = [
    bell(0.15, 72),
    bell(0.28, 76),
    bell(0.4, 79),
    click(0.65, 72),
    bell(0.65, 84),
    bell(0.9, 79),
    click(1.15, 60),
    ...[72, 76, 79, 84].map((note) => chime(1.15, note)),
];

const PARTY: Voice[] = [
    ...[72, 72, 79, 79, 81, 81].map((note, index) => bell(index * 0.16, note)),
    ...[60, 67, 69].map((note, index) => click(index * 0.32, note)),
    bell(0.96, 79),
    bell(1.12, 84),
    click(1.28, 60),
    ...[72, 76, 79, 84].map((note) => chime(1.28, note)),
];

/** What a sound is made of. The note is only for sounds that climb. */
export function voicesOf(sound: Sound, note = 72): Voice[] {
    switch (sound) {
        case 'pickUp':
            return [tick(0, 72)];
        case 'turn':
            return [tick(0, 76), tick(0.06, 79)];
        case 'place':
            return [click(0, note), bop(0, 48)];
        case 'back':
            return [bop(0, 60), bop(0.1, 55)];
        case 'hint':
            return [bell(0, 79), bell(0.08, 84), bell(0.16, 88)];
        case 'restart':
            return [84, 79, 76, 72].map((note, index) =>
                tick(index * 0.06, note),
            );
        case 'win':
            return WIN;
        case 'land':
            // The block is down after 0.42 seconds and bounces once, see --animate-drop.
            return [click(0.42, 67), bop(0.42, 48), tick(0.6, 72)];
        case 'party':
            return PARTY;
        case 'letter':
            return [tick(0, note)];
        case 'codeRight':
            return [72, 76, 79, 84].map((note, index) =>
                bell(index * 0.09, note),
            );
        case 'codeWrong':
            return [bop(0, 67), bop(0.16, 64)];
    }
}

function strike(
    context: BaseAudioContext,
    output: AudioNode,
    type: OscillatorType,
    [from, to]: [number, number],
    volume: number,
    start: number,
    length: number,
): void {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);

    if (from !== to) {
        oscillator.frequency.exponentialRampToValueAtTime(to, start + 0.05);
    }

    // From and to silence, without a crack.
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + length);
    oscillator.connect(gain).connect(output);
    oscillator.start(start);
    oscillator.stop(start + length);
}

/** Plans all voices of a sound on a context, live or offline. */
export function schedule(
    context: BaseAudioContext,
    output: AudioNode,
    voices: Voice[],
    start: number,
): void {
    for (const { kind, at, note, volume, length } of voices) {
        const pitch = 440 * 2 ** ((note - 69) / 12);
        const hit = (
            type: OscillatorType,
            times: number,
            part: number,
            lasts: number,
            slide = 1,
        ) =>
            strike(
                context,
                output,
                type,
                [pitch * times * slide, pitch * times],
                volume * part,
                start + at,
                length * lasts,
            );

        if (kind === 'block') {
            // The second tone of a wooden bar fades at once: that is the knock.
            hit('sine', 1, 1, 1);
            hit('sine', 2.76, 0.3, 0.25);
        } else if (kind === 'bell') {
            hit('sine', 1, 0.8, 1);
            hit('sine', 3, 0.12, 0.4);
        } else {
            hit('sine', 1, 1, 1, 1.4);
            hit('triangle', 2, 0.12, 0.5);
        }
    }
}

/** Modest, and never too loud when sounds come together. */
export function outputOf(context: BaseAudioContext): AudioNode {
    const volume = context.createGain();
    const limiter = context.createDynamicsCompressor();

    volume.gain.value = 0.35;
    limiter.threshold.value = -10;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    volume.connect(limiter).connect(context.destination);

    return volume;
}

const KEY = 'blokpuzzel:geluid';
const OFF = 'uit';
/** The same sound again within this time is left out. */
const TOO_SOON = 45;
/** A sound that has to wait longer for the browser comes too late. */
const TOO_LATE = 250;

let context: AudioContext | null = null;
let output: AudioNode | null = null;
let isOn: boolean | null = null;
const playing = new Map<Sound, { since: number; gain: GainNode }>();
const listeners = new Set<() => void>();

function read(): boolean {
    if (isOn === null) {
        try {
            isOn = localStorage.getItem(KEY) !== OFF;
        } catch {
            isOn = true;
        }
    }

    return isOn;
}

/** Lets the last bit of a sound fade instead of cutting it off. */
function hush(sound: Sound): void {
    const old = playing.get(sound);

    if (old && context) {
        old.gain.gain.setTargetAtTime(0, context.currentTime, 0.008);
        playing.delete(sound);
    }
}

function hushAll(): void {
    [...playing.keys()].forEach(hush);
}

/** Browsers allow sound only from a touch or key on, and iOS can stop it again later. */
function wake(): void {
    if (!read() || document.hidden) {
        return;
    }

    try {
        if (!context) {
            // Next to somebody's music, and silent when the phone is.
            const { audioSession } = navigator as Navigator & {
                audioSession?: { type: string };
            };

            if (audioSession) {
                audioSession.type = 'ambient';
            }

            context = new AudioContext({ latencyHint: 'interactive' });
            output = outputOf(context);
        }

        if (context.state !== 'running') {
            context.resume().catch(() => {});
        }
    } catch {
        // No sound here. The game does not need it.
    }
}

/** Plays a sound now, or not at all: it never waits, asks or fails. */
export function playSound(sound: Sound, note?: number): void {
    if (!context || !output || !read() || document.hidden) {
        return;
    }

    const asked = performance.now();
    const last = playing.get(sound);

    if (last && asked - last.since < TOO_SOON) {
        return;
    }

    const live = context;
    const target = output;

    const start = () => {
        try {
            hush(sound);

            const gain = live.createGain();

            gain.connect(target);
            playing.set(sound, { since: asked, gain });
            schedule(live, gain, voicesOf(sound, note), live.currentTime);
        } catch {
            // See wake.
        }
    };

    if (live.state === 'running') {
        start();
    } else {
        live.resume()
            .then(() => {
                if (
                    performance.now() - asked < TOO_LATE &&
                    !document.hidden &&
                    read()
                ) {
                    start();
                }
            })
            .catch(() => {});
    }
}

export function toggleSound(): void {
    isOn = !read();

    try {
        localStorage.setItem(KEY, isOn ? 'aan' : OFF);
    } catch {
        // Then it lasts until the page closes.
    }

    if (isOn) {
        wake();
        playSound('letter');
    } else {
        hushAll();
    }

    listeners.forEach((listener) => listener());
}

/** Once, when the app starts. */
export function prepareSounds(): void {
    const options = { capture: true, passive: true };

    // Making the context takes a moment, so a drag that starts here goes first.
    window.addEventListener('pointerdown', () => setTimeout(wake), options);
    // To iOS only letting go counts as a touch.
    window.addEventListener('pointerup', wake, options);
    window.addEventListener('keydown', wake, options);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            hushAll();
        }
    });
    window.addEventListener('storage', ({ key }) => {
        if (key === KEY || key === null) {
            isOn = null;
            listeners.forEach((listener) => listener());
        }
    });
}

/** Whether the sound is on, for everybody on this device. */
export function useSoundIsOn(): boolean {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener);

            return () => listeners.delete(listener);
        },
        read,
        () => true,
    );
}
