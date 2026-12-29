<?php

namespace App\Http\Controllers\Families;

use App\Families\CurrentPlayer;
use App\Http\Controllers\Controller;
use App\Models\Family;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class JoinController extends Controller
{
    /** Wrong codes per device address, so nobody can guess their way into a family. */
    private const PER_MINUTE = 5;

    private const PER_DAY = 50;

    public function create(Request $request): Response
    {
        return Inertia::render('family/join', [
            'initialCode' => $request->session()->get('initial_code'),
        ]);
    }

    public function store(Request $request, CurrentPlayer $currentPlayer): RedirectResponse
    {
        $request->validate(['code' => ['required', 'string', 'regex:/^[A-Za-z]{9}$/']]);

        $currentPlayer->startJoining($this->findFamily($request, $request->string('code')->value()));

        return to_route('family.who');
    }

    /**
     * The shared link: the same as filling in the code.
     */
    public function link(Request $request, CurrentPlayer $currentPlayer, string $code): RedirectResponse
    {
        try {
            $family = $this->findFamily($request, $code);
        } catch (ValidationException $exception) {
            $request->session()->flash('initial_code', strtoupper($code));

            return to_route('family.join')->withErrors($exception->errors());
        }

        $currentPlayer->startJoining($family);

        return to_route('family.who');
    }

    private function findFamily(Request $request, string $code): Family
    {
        $minute = "family-code:minute:{$request->ip()}";
        $day = "family-code:day:{$request->ip()}";

        // With "wait_long" the screen does not offer to try again in a minute.
        $tooManyToday = ValidationException::withMessages([
            'wait' => 'Dat was heel vaak mis. Probeer het over een dag weer.',
            'wait_long' => 'Dat was heel vaak mis. Probeer het over een dag weer.',
        ]);
        $tooManyNow = ValidationException::withMessages(['wait' => 'Dat was vaak mis. Over een minuut mag je weer.']);

        if (RateLimiter::tooManyAttempts($day, self::PER_DAY)) {
            throw $tooManyToday;
        }

        if (RateLimiter::tooManyAttempts($minute, self::PER_MINUTE)) {
            throw $tooManyNow;
        }

        // Counted before the code is looked up, so guesses sent all at once cannot slip past the limit.
        if (RateLimiter::hit($minute, 60) > self::PER_MINUTE) {
            throw $tooManyNow;
        }

        if (RateLimiter::hit($day, 86400) > self::PER_DAY) {
            throw $tooManyToday;
        }

        $family = Family::query()->where('code', strtoupper($code))->first();

        if (! $family) {
            throw ValidationException::withMessages(['code' => 'Deze code klopt niet']);
        }

        // Only wrong codes count.
        RateLimiter::decrement($minute, 60);
        RateLimiter::decrement($day, 86400);

        return $family;
    }
}
