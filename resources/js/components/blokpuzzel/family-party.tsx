import Confetti from '@/components/blokpuzzel/confetti';
import type { Snippet } from '@/components/blokpuzzel/confetti';
import FaceBlock from '@/components/blokpuzzel/face-block';
import { Crown } from '@/components/blokpuzzel/icons';
import { t } from '@/lib/blokpuzzel/language';
import { listNames } from '@/lib/blokpuzzel/text';
import type { Card } from '@/lib/blokpuzzel/types';
import { cn } from '@/lib/utils';

/** The left top of a snippet, how far it is turned, and whose color it has. */
type Spot = [x: number, y: number, turn: number, member: number];

const AROUND_WINNER: Spot[] = [
    [18, 26, 14, 2],
    [70, 62, -24, 4],
    [30, 122, 20, 1],
    [84, 150, -12, 3],
    [84, 8, 32, 1],
    [286, 22, -18, 0],
    [340, 56, 16, 3],
    [288, 104, 24, 2],
    [342, 138, -20, 4],
];

const ABOVE_TOWERS: Spot[] = [
    [132, 14, 18, 2],
    [158, 52, -20, 4],
    [226, 26, 28, 1],
    [300, 48, -14, 3],
    [372, 10, 22, 0],
    [448, 40, -26, 2],
    [528, 16, 12, 1],
    [604, 46, 24, 4],
];

const snippetsAt = (spots: Spot[], members: Card[]): Snippet[] =>
    spots.map(([x, y, turn, member]) => ({
        x: x + 8,
        y: y + 8,
        turn,
        color: members[member % members.length].color,
    }));

/** The width of all towers next to each other on the big screen, and of one crown with its edge. */
const TOWERS_WIDTH = 690;
const CROWN_WIDTH = 100;

/** Above the towers without a crown; those with one stand on the left. */
export function TowerConfetti({
    members,
    winners,
}: {
    members: Card[];
    winners: number;
}) {
    const crowned =
        (TOWERS_WIDTH / members.length) * (winners - 1) + CROWN_WIDTH;

    return (
        <Confetti
            snippets={snippetsAt(
                ABOVE_TOWERS.filter(([x]) => x > crowned),
                members,
            )}
        />
    );
}

type Props = {
    /** Sorted: the highest tower first. */
    members: Card[];
    winnerIds: number[];
    /** All blocks of this week together. */
    total: number;
};

/** The family lifts up whoever has the highest tower. */
export default function FamilyParty({ members, winnerIds, total }: Props) {
    const winners = members.filter(({ id }) => winnerIds.includes(id));
    const others = members.filter(({ id }) => !winnerIds.includes(id));
    const isShared = winners.length > 1;
    const isCrowded = isShared && winners.length > 3;
    const hooray = t.show.hooray(listNames(winners));

    return (
        <section
            aria-label={t.show.partyFor(listNames(winners))}
            className="flex min-h-0 flex-1 flex-col justify-end"
        >
            <div
                className="relative mx-auto flex w-full max-w-94 flex-col items-center max-[420px]:w-94 max-[420px]:[zoom:.85]"
                aria-hidden="true"
            >
                {!isShared && (
                    <Confetti snippets={snippetsAt(AROUND_WINNER, members)} />
                )}
                <div className="relative flex justify-center gap-2">
                    {winners.map(({ id, color }) => (
                        <div key={id} className="flex flex-col items-center">
                            <Crown
                                className={cn(
                                    'relative z-1 mb-[-3px] h-[78px] w-25',
                                    isShared && 'mb-[-2px] h-12.5 w-16',
                                    isCrowded && 'h-9 w-11.5',
                                )}
                            />
                            <FaceBlock
                                color={color}
                                size={
                                    isCrowded
                                        ? 'tower'
                                        : isShared
                                          ? 'cheering'
                                          : 'winner'
                                }
                                mouth="open"
                            />
                        </div>
                    ))}
                </div>
                {others.length > 0 && (
                    <div
                        className={cn(
                            'relative mt-0.5 flex w-full justify-between gap-1',
                            others.length < 3 && 'justify-center gap-2',
                        )}
                    >
                        {others.map(({ id, color }, index) => {
                            /** From -1 on the left to 1 on the right. */
                            const side =
                                others.length > 1
                                    ? (2 * index) / (others.length - 1) - 1
                                    : 0;

                            return (
                                <FaceBlock
                                    key={id}
                                    color={color}
                                    size={
                                        others.length > 4 ? 'tower' : 'cheering'
                                    }
                                    mouth="cheer"
                                    look={[
                                        Math.round(
                                            -Math.sign(side) * 2.5 - side * 1.5,
                                        ),
                                        -6,
                                    ]}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
            <h2 className="mt-5 text-[32px]/9 font-extrabold tracking-title">
                {hooray[0]} <span className="block">{hooray[1]}</span>
            </h2>
            <p className="mt-2">
                {members.length > 1
                    ? t.show.builtTogether(total)
                    : t.show.builtAlone(total)}
            </p>
        </section>
    );
}
