<?php

namespace App\Http\Controllers\Families;

use App\Families\CurrentPlayer;
use App\Http\Controllers\Controller;
use App\Http\Requests\Families\AddPlayerRequest;
use App\Http\Requests\Families\ChoosePlayerRequest;
use App\Models\Player;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PlayerController extends Controller
{
    /**
     * Who are you? This replaces logging in.
     */
    public function index(CurrentPlayer $currentPlayer): Response|RedirectResponse
    {
        $family = $currentPlayer->family();

        if (! $family) {
            return to_route('family.join');
        }

        return Inertia::render('family/who', [
            'family' => ['name' => $family->name],
            'members' => $family->players->map->toCard(),
            'isFull' => $family->isFull(),
        ]);
    }

    /**
     * Somebody new joins and plays on this device from now on.
     */
    public function store(AddPlayerRequest $request, CurrentPlayer $currentPlayer): RedirectResponse
    {
        $player = $request->createPlayer();

        $request->bringAlong($player);
        $currentPlayer->set($player);

        return to_route('family.show');
    }

    /**
     * Somebody else who plays on this device, such as a child. The current player stays the same.
     */
    public function add(AddPlayerRequest $request, CurrentPlayer $currentPlayer): RedirectResponse
    {
        $currentPlayer->rememberAddedHere($request->createPlayer());

        return back();
    }

    public function choose(ChoosePlayerRequest $request, CurrentPlayer $currentPlayer, Player $player): RedirectResponse
    {
        $request->bringAlong($player);
        $currentPlayer->set($player);

        return to_route('family.show');
    }
}
