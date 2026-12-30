<?php

namespace App\Families;

use App\Models\Family;
use App\Models\Player;
use App\Models\Solve;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Date;

/**
 * The towers of this week, Monday to Sunday: one block for every daily puzzle somebody finished.
 */
class WeekStandings
{
    /** From this hour on Sunday the week is over, even if somebody has not played. */
    private const CLOSING_HOUR = 20;

    /** @var Collection<int, array{id: int, name: string, color: string, days: list<string>, isYou: bool}> */
    public readonly Collection $members;

    public readonly bool $isFinished;

    public function __construct(private readonly Family $family, Player $you)
    {
        $today = Date::today();

        $this->members = $this->family->players()
            ->with(['solves' => fn ($query) => $query->whereHas(
                'puzzle',
                fn ($puzzles) => $puzzles->whereBetween('date', [$today->copy()->startOfWeek(CarbonInterface::MONDAY)->toDateString(), $today->toDateString()]),
            ), 'solves.puzzle'])
            ->get()
            ->map(fn (Player $player) => [
                ...$player->toCard(),
                'days' => array_values($player->solves
                    ->sortBy(fn (Solve $solve) => $solve->puzzle->date)
                    ->map(fn (Solve $solve) => self::dayLabel($solve->puzzle->date))
                    ->all()),
                'isYou' => $player->is($you),
            ])
            // The highest tower first. With equal towers you come first, then whoever joined first.
            ->sortBy([fn (array $a, array $b) => [count($b['days']), $b['isYou']] <=> [count($a['days']), $a['isYou']]])
            ->values();

        $solvedToday = fn (array $member) => in_array(self::todayLabel(), $member['days'], true);

        $this->isFinished = $today->isSunday()
            && $this->members->contains(fn (array $member) => $member['isYou'] && $solvedToday($member))
            && ($this->members->every($solvedToday) || Date::now()->hour >= self::CLOSING_HOUR);
    }

    public static function todayLabel(): string
    {
        return self::dayLabel(Date::today());
    }

    /**
     * The day in two letters, in the language of the visitor.
     */
    private static function dayLabel(CarbonInterface $date): string
    {
        return $date->locale(app()->getLocale())->minDayName;
    }

    /**
     * How many blocks fit in a tower. At the end of the week only the days since the family began count.
     */
    public function height(): int
    {
        $monday = Date::today()->startOfWeek(CarbonInterface::MONDAY);

        return $this->isFinished && $this->family->created_at->greaterThan($monday)
            ? 8 - $this->family->created_at->dayOfWeekIso
            : 7;
    }

    /**
     * Everybody with the highest tower.
     *
     * @return list<int>
     */
    public function winnerIds(): array
    {
        $highest = count($this->members->first()['days'] ?? []);

        return array_values($this->members
            ->filter(fn (array $member) => $highest > 0 && count($member['days']) === $highest)
            ->pluck('id')
            ->all());
    }
}
