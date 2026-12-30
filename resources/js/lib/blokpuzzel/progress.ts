import { useSyncExternalStore } from 'react';
import { FREE_SHAPES, PUZZLES } from '@/lib/blokpuzzel/levels';
import type { BlockColor, Cell, Player } from '@/lib/blokpuzzel/types';

/** Where a piece is: in the tray without a place, on the board with one. */
export type Placement = { turns: number; at: Cell | null };

export type FreeBlock = {
    id: number;
    shape: number;
    color: BlockColor;
    turns: number;
    at: Cell;
};

export type Progress = {
    /** The open puzzle: "dag", "vrij" or the id of a fixed one. */
    level: string;
    /** The daily puzzle this progress is about. */
    dailyId: string | null;
    finished: string[];
    /** Finished before, but being built once more. */
    again: string[];
    boards: Record<string, Placement[]>;
    free: {
        color: BlockColor | null;
        eyes: boolean;
        turns: number[];
        blocks: FreeBlock[];
        /** What "Zet terug" brings back. */
        cleared: FreeBlock[] | null;
    };
};

const PREFIX = 'blokpuzzel:';
const GUEST = `${PREFIX}guest`;

const EMPTY: Progress = {
    level: 'dag',
    dailyId: null,
    finished: [],
    again: [],
    boards: {},
    free: {
        color: null,
        eyes: false,
        turns: FREE_SHAPES.map(() => 0),
        blocks: [],
        cleared: null,
    },
};

/** Also what we play with when the browser does not let us store anything. */
const memory = new Map<string, Progress>();
const listeners = new Set<() => void>();

const keyOf = (playerId: number | null): string =>
    playerId === null ? GUEST : `${PREFIX}player:${playerId}`;

const isDaily = (id: string): boolean => id.startsWith('dag-');

const unique = <T>(items: T[]): T[] => [...new Set(items)];

function load(key: string): Progress {
    try {
        const stored = JSON.parse(
            localStorage.getItem(key) ?? 'null',
        ) as Partial<Progress> | null;

        return stored
            ? { ...EMPTY, ...stored, free: { ...EMPTY.free, ...stored.free } }
            : EMPTY;
    } catch {
        return EMPTY;
    }
}

function read(key: string): Progress {
    const known = memory.get(key);

    if (known) {
        return known;
    }

    const progress = load(key);
    memory.set(key, progress);

    return progress;
}

function write(key: string, progress: Progress | null): void {
    memory.set(key, progress ?? EMPTY);

    try {
        if (progress) {
            localStorage.setItem(key, JSON.stringify(progress));
        } else {
            localStorage.removeItem(key);
        }
    } catch {
        // Storage is blocked or full: the progress stays in memory until the page closes.
    }

    listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent): void {
    if (event.key === null) {
        memory.clear();
    } else if (event.key.startsWith(PREFIX)) {
        memory.delete(event.key);
    } else {
        return;
    }

    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
    if (listeners.size === 0) {
        window.addEventListener('storage', onStorage);
    }

    listeners.add(listener);

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            window.removeEventListener('storage', onStorage);
        }
    };
}

/** A new day has a new puzzle, so the old one goes and the new one is ready to play. */
function forToday(progress: Progress, dailyId: string): Progress {
    if (progress.dailyId === dailyId) {
        return progress;
    }

    const isCurrent = (id: string) => !isDaily(id) || id === dailyId;

    return {
        ...progress,
        dailyId,
        level: 'dag',
        finished: progress.finished.filter(isCurrent),
        boards: Object.fromEntries(
            Object.entries(progress.boards).filter(([id]) => isCurrent(id)),
        ),
    };
}

export type ProgressStore = {
    progress: Progress;
    /** Everything that is finished, here or on another device. */
    finished: string[];
    update: (change: (progress: Progress) => Progress) => void;
};

/** What the player, or a guest, built on this device. */
export function useProgress(
    player: Pick<Player, 'id' | 'finished'> | null,
    dailyId: string,
): ProgressStore {
    const key = keyOf(player?.id ?? null);
    const stored = useSyncExternalStore(
        subscribe,
        () => read(key),
        () => EMPTY,
    );
    const progress = forToday(stored, dailyId);

    return {
        progress,
        finished: unique([
            ...progress.finished,
            ...(player?.finished ?? []),
        ]).filter((id) => !progress.again.includes(id)),
        update: (change) => write(key, change(forToday(read(key), dailyId))),
    };
}

/** The date the server calls today, whatever the clock of this device says about its place. */
export const dateOfToday = (): string =>
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });

/** What a guest takes along when they start or join a family. */
export function guestProgress(): { figures: string[]; solved_today: boolean } {
    const { finished } = read(GUEST);

    return {
        figures: PUZZLES.map(({ id }) => id).filter((id) =>
            finished.includes(id),
        ),
        solved_today: finished.includes(`dag-${dateOfToday()}`),
    };
}

/** The guest has a name now: what they built here becomes theirs. */
export function giveGuestProgressTo(playerId: number): void {
    const guest = read(GUEST);

    if (guest === EMPTY) {
        return;
    }

    const own = read(keyOf(playerId));

    write(keyOf(playerId), {
        ...guest,
        finished: unique([...own.finished, ...guest.finished]),
        boards: { ...own.boards, ...guest.boards },
        free: guest.free.blocks.length > 0 ? guest.free : own.free,
    });
    write(GUEST, null);
}
