<?php

namespace App\Http\Controllers;

use App\Families\CurrentPlayer;
use App\Http\Requests\Push\StorePushSubscriptionRequest;
use App\Models\PushSubscription;
use App\Push\PushEndpoint;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PushSubscriptionController extends Controller
{
    /**
     * Also called when a device changes player: the subscription moves along.
     */
    public function store(StorePushSubscriptionRequest $request, CurrentPlayer $currentPlayer): Response
    {
        $player = $currentPlayer->get();

        $subscription = PushSubscription::query()->updateOrCreate(
            ['endpoint' => $request->validated('endpoint')],
            [
                'public_key' => $request->validated('keys.p256dh'),
                'auth_token' => $request->validated('keys.auth'),
                'player_id' => $player?->id,
                'locale' => app()->getLocale(),
            ],
        );
        $subscription->touch();

        if ($player) {
            // The ones heard from longest ago make room.
            $keep = PushSubscription::query()
                ->where('player_id', $player->id)
                ->latest('updated_at')
                ->latest('id')
                ->limit(PushSubscription::MAX_PER_PLAYER)
                ->pluck('id');

            PushSubscription::query()->where('player_id', $player->id)->whereNotIn('id', $keep)->delete();
        }

        return response()->noContent();
    }

    public function destroy(Request $request): Response
    {
        $validated = $request->validate(['endpoint' => ['required', 'string', 'max:'.PushEndpoint::MAX_LENGTH]]);

        PushSubscription::query()->where('endpoint', $validated['endpoint'])->delete();

        return response()->noContent();
    }
}
