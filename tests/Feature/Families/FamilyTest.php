<?php

namespace Tests\Feature\Families;

use App\Enums\BlockColor;
use App\Http\Requests\Families\AddPlayerRequest;
use App\Models\DailyPuzzle;
use App\Models\Family;
use App\Models\Player;
use Closure;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery;
use Tests\TestCase;

class FamilyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(Date::parse('2026-12-29 10:00'));
    }

    public function test_the_landing_page_and_the_game_show_the_puzzle_of_today(): void
    {
        foreach (['home' => 'home', 'play' => 'play'] as $route => $component) {
            $this->get(route($route))->assertOk()->assertInertia(fn (Assert $page) => $page
                ->component($component)
                ->where('puzzle.fullName', 'de kat')
                ->where('player', null));
        }

        $this->assertDatabaseCount('daily_puzzles', 1);
    }

    public function test_starting_a_family_takes_along_what_was_already_built(): void
    {
        $this->post(route('family.store'), [
            'name' => 'Laura',
            'family_name' => 'Familie Jensen',
            'color' => 'pink',
            'figures' => ['huis', 'vis'],
            'solved_today' => true,
        ])->assertRedirect(route('family.code'));

        $player = Player::query()->sole();
        $this->assertSame(['huis', 'vis'], $player->figures);
        $this->assertTrue($player->hasSolved(DailyPuzzle::today()));
        $this->assertMatchesRegularExpression('/^[A-Z]{9}$/', $player->family->code);
        $this->assertCount(3, array_unique($player->family->codeWords()));
    }

    public function test_starting_a_family_needs_both_names(): void
    {
        $this->post(route('family.store'), ['color' => 'pink'])->assertSessionHasErrors(['name', 'family_name']);
        $this->post(route('family.store'), ['name' => 'Laura', 'family_name' => 'Familie Jensen', 'color' => 'navy'])->assertSessionHasErrors('color');
    }

    public function test_somebody_joins_with_the_code_and_gets_their_own_block(): void
    {
        $family = $this->family();

        $this->post(route('family.join.store'), ['code' => 'vospetzon'])->assertRedirect(route('family.who'));
        $this->get(route('family.who'))->assertInertia(fn (Assert $page) => $page->component('family/who')->has('members', 2));
        $this->post(route('family.who.store'), ['name' => 'Opa Tom', 'color' => 'green'])->assertRedirect(route('family.show'));

        $this->assertSame(BlockColor::Green, $family->players()->where('name', 'Opa Tom')->sole()->color);
    }

    public function test_the_shared_link_works_like_the_code(): void
    {
        $this->family();

        $this->get('/doe-mee/vospetzon')->assertRedirect(route('family.who'));
        $this->get('/doe-mee/vospetzee')->assertRedirect(route('family.join'))->assertSessionHasErrors('code');
    }

    public function test_guessing_codes_is_slowed_down(): void
    {
        $this->family();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post(route('family.join.store'), ['code' => 'VOSPETZEE'])->assertSessionHasErrors('code');
        }

        $this->post(route('family.join.store'), ['code' => 'VOSPETZON'])->assertSessionHasErrors('wait');
        $this->get('/doe-mee/vospetzon')->assertSessionHasErrors('wait');

        $this->travel(61)->seconds();
        $this->post(route('family.join.store'), ['code' => 'VOSPETZON'])->assertRedirect(route('family.who'));
    }

    public function test_names_and_colors_are_unique_within_a_family(): void
    {
        $family = $this->family();
        $this->post(route('family.join.store'), ['code' => $family->code]);

        $this->post(route('family.who.store'), ['name' => 'laura', 'color' => 'green'])->assertSessionHasErrors('name');
        $this->post(route('family.who.store'), ['name' => 'Oma Joan', 'color' => 'pink'])->assertSessionHasErrors('color');
    }

    public function test_a_family_has_room_for_six(): void
    {
        $family = $this->family();
        $this->as($family->players()->firstOrFail());

        foreach (['Pieter-Christiaan', 'Opa Tom', 'Oma Joan', 'Bas'] as $name) {
            $this->post(route('family.players.add'), ['name' => $name])->assertSessionHasNoErrors();
        }

        $this->post(route('family.players.add'), ['name' => 'Zoë'])->assertSessionHasErrors('name');
        $this->assertCount(6, $family->players()->pluck('color')->unique());
    }

    public function test_you_cannot_become_somebody_in_another_family(): void
    {
        $stranger = Player::factory()->create();

        $this->post(route('family.who.choose', $stranger))->assertForbidden();
        $this->as($this->family()->players()->firstOrFail());
        $this->post(route('family.who.choose', $stranger))->assertForbidden();
        $this->post(route('family.who.store'), ['name' => 'Bas'])->assertRedirect(route('family.show'));
        $this->assertCount(1, $stranger->family->players()->get());
    }

    public function test_finishing_the_daily_puzzle_adds_one_block_to_your_tower(): void
    {
        $player = $this->family()->players()->firstOrFail();
        $this->as($player);

        $this->post(route('play.finished'), ['finished' => ['dag-2026-12-29', 'huis']])->assertSessionHasNoErrors();
        $this->post(route('play.finished'), ['finished' => ['dag-2026-12-29', 'huis']]);

        $this->assertCount(1, $player->solves()->get());
        $this->assertSame(['huis'], $player->fresh()?->figures);

        $this->get(route('family.show'))->assertInertia(fn (Assert $page) => $page
            ->component('family/show')
            ->where('members.0.days', ['di'])
            ->where('solvedToday', true)
            ->where('justBuilt', true));
        $this->get(route('family.show'))->assertInertia(fn (Assert $page) => $page->where('justBuilt', false));
    }

    public function test_only_the_puzzle_of_today_counts(): void
    {
        $this->as($this->family()->players()->firstOrFail());

        $this->post(route('play.finished'), ['finished' => ['dag-2026-12-28']])->assertSessionHasErrors();
        $this->assertDatabaseCount('solves', 0);
    }

    public function test_a_guest_cannot_put_a_block_on_a_tower(): void
    {
        $this->post(route('play.finished'), ['finished' => ['huis']])->assertForbidden();
    }

    public function test_the_week_ends_on_sunday_when_everybody_has_played(): void
    {
        $family = $this->family();
        [$laura, $maria] = $family->players()->get()->all();
        $this->as($laura);

        $this->travelTo(Date::parse('2027-01-02 10:00'));
        $laura->bringAlong([], true);
        $this->travelTo(Date::parse('2027-01-03 10:00'));
        $laura->bringAlong([], true);

        $this->get(route('family.show'))->assertInertia(fn (Assert $page) => $page->where('weekIsFinished', false)->where('height', 7));

        $maria->bringAlong([], true);

        $this->get(route('family.show'))->assertInertia(fn (Assert $page) => $page
            ->where('weekIsFinished', true)
            // The family began on Tuesday.
            ->where('height', 6)
            ->where('winnerIds', [$laura->id])
            ->where('members.0.days', ['za', 'zo']));

        $this->travelTo(Date::parse('2027-01-04 10:00'));
        $this->get(route('family.show'))->assertInertia(fn (Assert $page) => $page->where('members.0.days', [])->where('winnerIds', []));
    }

    public function test_without_a_family_the_family_pages_lead_to_the_start(): void
    {
        $this->get(route('family.show'))->assertRedirect(route('family.create'));
        $this->get(route('family.code'))->assertRedirect(route('family.create'));
        $this->get(route('family.who'))->assertRedirect(route('family.join'));
        $this->get(route('family.create'))->assertOk();
        $this->get(route('family.join'))->assertOk();
    }

    public function test_the_code_page_knows_who_you_are_and_who_you_added_here(): void
    {
        $family = $this->family();
        $laura = $family->players()->firstOrFail();
        $this->as($laura);

        $this->get(route('family.code'))->assertInertia(fn (Assert $page) => $page
            ->where('player', ['id' => $laura->id, 'name' => 'Laura', 'color' => 'pink'])
            ->where('playersHere', [])
            ->missing('playerId'));

        $this->post(route('family.players.add'), ['name' => 'Bas'])->assertSessionHasNoErrors();
        $bas = $family->players()->where('name', 'Bas')->sole();

        $this->get(route('family.code'))->assertInertia(fn (Assert $page) => $page->where('playersHere', [$bas->id]));
    }

    public function test_somebody_added_next_to_you_lands_in_your_own_family(): void
    {
        $family = $this->family();
        $other = Family::factory()->create(['code' => 'KATPETZON']);
        $this->as($family->players()->firstOrFail());
        $this->post(route('family.join.store'), ['code' => 'KATPETZON'])->assertRedirect(route('family.who'));

        $this->post(route('family.players.add'), ['name' => 'Bas'])->assertSessionHasNoErrors();

        $this->assertSame(3, $family->players()->count());
        $this->assertSame(0, $other->players()->count());
    }

    public function test_a_failed_link_fills_in_the_code(): void
    {
        $this->get(route('family.join'))->assertInertia(fn (Assert $page) => $page->where('initialCode', null));

        $this->get('/doe-mee/vospetzee')->assertRedirect(route('family.join'));
        $this->get(route('family.join'))->assertInertia(fn (Assert $page) => $page->where('initialCode', 'VOSPETZEE'));
        $this->get(route('family.join'))->assertInertia(fn (Assert $page) => $page->where('initialCode', null));
    }

    public function test_a_link_that_has_to_wait_fills_in_the_code(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post(route('family.join.store'), ['code' => 'VOSPETZEE']);
        }

        $this->get('/doe-mee/vospetzon')->assertSessionHasErrors('wait');
        $this->get(route('family.join'))->assertInertia(fn (Assert $page) => $page->where('initialCode', 'VOSPETZON'));
    }

    public function test_the_limit_of_a_day_does_not_offer_to_try_again_in_a_minute(): void
    {
        RateLimiter::increment('family-code:day:127.0.0.1', 86400, 50);

        $this->post(route('family.join.store'), ['code' => 'VOSPETZON'])->assertSessionHasErrors(['wait', 'wait_long']);

        RateLimiter::clear('family-code:day:127.0.0.1');
        RateLimiter::increment('family-code:minute:127.0.0.1', 60, 5);

        $this->post(route('family.join.store'), ['code' => 'VOSPETZON'])
            ->assertSessionHasErrors('wait')
            ->assertSessionDoesntHaveErrors('wait_long');
    }

    public function test_right_codes_do_not_count_towards_the_limit(): void
    {
        $this->family();

        for ($attempt = 0; $attempt < 8; $attempt++) {
            $this->post(route('family.join.store'), ['code' => 'VOSPETZON'])->assertRedirect(route('family.who'));
        }
    }

    public function test_guesses_sent_at_the_same_time_do_not_pass_the_limit(): void
    {
        $this->family();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post(route('family.join.store'), ['code' => 'VOSPETZEE']);
        }

        // As if this request looked at the counter before those five were counted.
        $limiter = Mockery::mock(app(\Illuminate\Cache\RateLimiter::class));
        $limiter->shouldReceive('tooManyAttempts')->andReturnFalse();
        RateLimiter::swap($limiter);

        $this->post(route('family.join.store'), ['code' => 'VOSPETZON'])->assertSessionHasErrors('wait');
    }

    public function test_a_color_taken_at_the_same_moment_gives_an_error(): void
    {
        $family = $this->family();
        $this->post(route('family.join.store'), ['code' => $family->code]);
        $this->meanwhile(fn () => $family->players()->create(['name' => 'Bas', 'color' => 'green']));

        $this->post(route('family.who.store'), ['name' => 'Opa Tom', 'color' => 'green'])->assertSessionHasErrors('color');

        $this->assertSame(3, $family->players()->count());
    }

    public function test_the_last_place_taken_at_the_same_moment_gives_an_error(): void
    {
        $family = $this->family();

        foreach (['orange' => 'Pieter', 'green' => 'Tom', 'white' => 'Joan'] as $color => $name) {
            $family->players()->create(['name' => $name, 'color' => $color]);
        }

        $this->post(route('family.join.store'), ['code' => $family->code]);
        $this->meanwhile(fn () => $family->players()->create(['name' => 'Bas', 'color' => 'sky']));

        $this->post(route('family.who.store'), ['name' => 'Zoë'])->assertSessionHasErrors('name');

        $this->assertSame(6, $family->players()->count());
    }

    public function test_a_name_that_is_not_text_gives_an_error(): void
    {
        $family = $this->family();
        $this->post(route('family.join.store'), ['code' => $family->code]);

        $this->post(route('family.who.store'), ['name' => ['Bas']])->assertSessionHasErrors('name');
    }

    public function test_a_puzzle_finished_just_after_midnight_counts_for_the_day_before(): void
    {
        $player = $this->family()->players()->firstOrFail();
        $this->as($player);
        $this->travelTo(Date::parse('2026-12-29 23:59'));
        $this->get(route('play'))->assertOk();

        $this->travelTo(Date::parse('2026-12-30 00:10'));
        $this->post(route('play.finished'), ['finished' => ['dag-2026-12-29', 'huis']])->assertSessionHasNoErrors();

        $solve = $player->solves()->sole();
        $this->assertSame('2026-12-29', $solve->puzzle->date->toDateString());
        $this->assertSame(['huis'], $player->fresh()?->figures);

        $this->travelTo(Date::parse('2026-12-30 01:00'));
        $this->post(route('play.finished'), ['finished' => ['dag-2026-12-29']])->assertSessionHasErrors();
    }

    public function test_the_week_and_the_day_follow_dutch_time(): void
    {
        // Sunday evening in UTC is already Monday here.
        $this->travelTo(Date::parse('2027-01-03 23:30', 'UTC'));

        $this->assertSame('2027-01-04', Date::today()->toDateString());
    }

    private function meanwhile(Closure $somebodyElse): void
    {
        // Runs after the request is validated and before the controller uses it.
        $this->app->afterResolving(AddPlayerRequest::class, function () use ($somebodyElse): void {
            $somebodyElse();
        });
    }

    private function family(): Family
    {
        $family = Family::factory()->create(['code' => 'VOSPETZON']);
        $family->players()->create(['name' => 'Laura', 'color' => 'pink']);
        $family->players()->create(['name' => 'Maria Anna', 'color' => 'yellow']);

        return $family;
    }

    private function as(Player $player): void
    {
        $this->withCookie('blokpuzzel_player', (string) $player->id);
    }
}
