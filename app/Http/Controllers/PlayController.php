<?php

namespace App\Http\Controllers;

use App\Families\CurrentPlayer;
use App\Models\DailyPuzzle;
use App\Models\Player;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlayController extends Controller
{
    public function home(CurrentPlayer $currentPlayer): Response
    {
        return Inertia::render('home', $this->props($currentPlayer->get()));
    }

    public function show(CurrentPlayer $currentPlayer): Response
    {
        return Inertia::render('play', $this->props($currentPlayer->get()));
    }

    /**
     * A player in a family finished a puzzle. The puzzle of the day puts a block on their tower.
     */
    public function store(Request $request, CurrentPlayer $currentPlayer): RedirectResponse
    {
        $today = DailyPuzzle::today();
        $player = $currentPlayer->get() ?? abort(403);
        $puzzles = collect([$today, DailyPuzzle::justEnded()])->filter();

        $validated = $request->validate([
            'finished' => ['required', 'array'],
            'finished.*' => ['string', Rule::in([...Player::FIGURES, ...$puzzles->map->gameId()])],
        ]);

        foreach ($puzzles as $puzzle) {
            if (in_array($puzzle->gameId(), $validated['finished'], true) && $player->solve($puzzle)) {
                $request->session()->put('just_built', true);
            }
        }

        $player->bringAlong(array_values(array_intersect($validated['finished'], Player::FIGURES)), false);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function props(?Player $player): array
    {
        $puzzle = DailyPuzzle::today();

        return [
            'puzzle' => $puzzle->toGame(),
            'player' => $player ? [
                ...$player->toCard(),
                'familyName' => $player->family->name,
                'finished' => [...$player->figures, ...($player->hasSolved($puzzle) ? [$puzzle->gameId()] : [])],
            ] : null,
        ];
    }
}
