<?php

namespace App\Http\Controllers\Families;

use App\Families\CurrentPlayer;
use App\Families\FamilyCode;
use App\Families\WeekStandings;
use App\Http\Controllers\Controller;
use App\Http\Requests\Families\StartFamilyRequest;
use App\Models\DailyPuzzle;
use App\Models\Family;
use App\Models\Player;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class FamilyController extends Controller
{
    /**
     * The towers of this week.
     */
    public function show(Request $request, CurrentPlayer $currentPlayer): Response|RedirectResponse
    {
        $player = $currentPlayer->get();

        if (! $player) {
            return to_route('family.create');
        }

        $puzzle = DailyPuzzle::today();
        $standings = new WeekStandings($player->family, $player);

        return Inertia::render('family/show', [
            'family' => ['name' => $player->family->name, 'code' => $player->family->codeWords()],
            'player' => $player->toCard(),
            'puzzle' => $puzzle->toGame(),
            'solvedToday' => $player->hasSolved($puzzle),
            'members' => $standings->members,
            'height' => $standings->height(),
            'today' => ['label' => WeekStandings::todayLabel(), 'day' => Date::today()->day, 'tomorrow' => Date::tomorrow()->day],
            'weekIsFinished' => $standings->isFinished,
            'winnerIds' => $standings->winnerIds(),
            'justBuilt' => (bool) $request->session()->pull('just_built', false),
        ]);
    }

    public function create(CurrentPlayer $currentPlayer): Response|RedirectResponse
    {
        return $currentPlayer->get() ? to_route('family.show') : Inertia::render('family/create');
    }

    public function store(StartFamilyRequest $request, CurrentPlayer $currentPlayer): RedirectResponse
    {
        $player = DB::transaction(function () use ($request): Player {
            $family = Family::query()->create(['name' => $request->validated('family_name'), 'code' => FamilyCode::unused()]);

            return $family->players()->create($request->safe()->only(['name', 'color']));
        });

        $request->bringAlong($player);
        $currentPlayer->set($player);

        return to_route('family.code');
    }

    /**
     * The code to pass on, and the house that fills up with everybody who uses it.
     */
    public function code(CurrentPlayer $currentPlayer): Response|RedirectResponse
    {
        $player = $currentPlayer->get();

        if (! $player) {
            return to_route('family.create');
        }

        $members = $player->family->players;

        return Inertia::render('family/code', [
            'family' => ['name' => $player->family->name, 'code' => $player->family->codeWords()],
            'members' => $members->map->toCard(),
            'player' => $player->toCard(),
            'playersHere' => array_values(array_intersect($currentPlayer->addedHere(), $members->modelKeys())),
            'link' => route('family.link', ['code' => strtolower($player->family->code)]),
            'maxPlayers' => Family::MAX_PLAYERS,
        ]);
    }
}
