<?php

namespace Tests\Feature;

use App\Http\Middleware\SetLocale;
use App\Models\DailyPuzzle;
use App\Models\Family;
use App\Puzzles\FigureNames;
use App\Puzzles\PuzzleDesign;
use App\Puzzles\PuzzleGenerator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class LanguageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(Date::parse('2026-12-29 10:00'));
    }

    #[TestWith(['nl', 'nl'])]
    #[TestWith(['de', 'de'])]
    #[TestWith(['es-ES', 'es'])]
    #[TestWith(['fr-CA', 'fr'])]
    #[TestWith(['de-CH,de;q=0.9,en;q=0.8', 'de'])]
    #[TestWith(['en-US,en;q=0.9', 'en'])]
    #[TestWith(['de;q=0.5, fr;q=0.9', 'fr'])]
    #[TestWith(['it-IT, es;q=0.4', 'es'])]
    #[TestWith(['', 'nl'])]
    #[TestWith(['*', 'nl'])]
    #[TestWith(['it-IT,pt;q=0.8', 'en'])]
    public function test_the_language_follows_the_browser(string $header, string $locale): void
    {
        $response = $this->withHeader('Accept-Language', $header)->get(route('home'));

        $response->assertInertia(fn (Assert $page) => $page->where('locale', $locale));
        $response->assertSee("<html lang=\"{$locale}\"", false);
        $this->assertContains('Accept-Language', $response->baseResponse->getVary());
    }

    public function test_a_chosen_language_wins_from_the_browser(): void
    {
        $this->withHeader('Accept-Language', 'en');

        $this->from(route('family.join'))->post(route('language'), ['locale' => 'fr'])
            ->assertRedirect('/familie/meedoen')
            ->assertPlainCookie(SetLocale::COOKIE, 'fr');

        $this->withUnencryptedCookie(SetLocale::COOKIE, 'fr')->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'fr'));
        $this->get('/bestaat-niet')->assertNotFound()->assertSee(e(__('errors.404.title', [], 'fr')), false);
    }

    public function test_only_the_five_languages_can_be_chosen(): void
    {
        $this->post(route('language'), ['locale' => 'it'])->assertSessionHasErrors('locale');
        $this->post(route('language'), ['locale' => ['nl']])->assertSessionHasErrors('locale');

        $this->withHeader('Accept-Language', 'de')->withUnencryptedCookie(SetLocale::COOKIE, 'it')->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'de'));
    }

    public function test_choosing_a_language_never_leads_to_another_site(): void
    {
        $this->from('https://elders.example/pad')->post(route('language'), ['locale' => 'de'])->assertRedirect('/pad');
    }

    #[TestWith(['nl'])]
    #[TestWith(['en'])]
    #[TestWith(['fr'])]
    #[TestWith(['es'])]
    #[TestWith(['de'])]
    public function test_error_pages_speak_the_language_also_for_unknown_addresses(string $locale): void
    {
        config(['app.debug' => false]);
        $this->withHeader('Accept-Language', $locale);

        $response = $this->get('/bestaat-niet')->assertNotFound()
            ->assertSee("<html lang=\"{$locale}\">", false)
            ->assertSee('<h1>'.e(__('errors.404.title', [], $locale)).'</h1>', false)
            ->assertSee(e(__('errors.home', [], $locale)), false);
        $this->assertContains('Accept-Language', $response->baseResponse->getVary());

        foreach ([403, 419, 429, 500, 503] as $status) {
            Route::get("kapot-{$status}", fn () => abort($status));
            $this->get("kapot-{$status}")->assertStatus($status)->assertSee('<h1>'.e(__("errors.{$status}.title", [], $locale)).'</h1>', false);
        }
    }

    public function test_validation_and_day_labels_are_translated(): void
    {
        $this->withHeader('Accept-Language', 'de');
        $this->post(route('family.store'), ['color' => 'pink'])
            ->assertSessionHasErrors(['name' => 'Schreib deinen Vornamen, dann geht es weiter.']);
        $this->post(route('family.join.store'), ['code' => 'VOSPETZEE'])
            ->assertSessionHasErrors(['code' => 'Dieser Code stimmt nicht']);

        $family = Family::factory()->create(['code' => 'VOSPETZON']);
        $player = $family->players()->create(['name' => 'Laura', 'color' => 'pink']);
        $player->solve(DailyPuzzle::today());
        $this->withCookie('blokpuzzel_player', (string) $player->id);

        $this->post(route('family.players.add'), ['name' => 'laura'])
            ->assertSessionHasErrors(['name' => 'Bei euch heißt schon jemand laura. Häng einen Buchstaben an, zum Beispiel laura J.']);

        foreach (['nl' => 'di', 'en' => 'Tu', 'fr' => 'ma', 'es' => 'ma', 'de' => 'Di'] as $locale => $label) {
            $this->withHeader('Accept-Language', $locale)->get(route('family.show'))->assertInertia(fn (Assert $page) => $page
                ->where('today.label', $label)
                ->where('members.0.days', [$label]));
        }
    }

    public function test_every_day_of_the_week_has_its_own_label(): void
    {
        $labelsPerLocale = [];

        foreach (['nl', 'en', 'fr', 'es', 'de'] as $locale) {
            $labels = array_map(fn (int $day) => Date::parse('2026-12-28')->addDays($day)->locale($locale)->minDayName, range(0, 6));
            $labelsPerLocale[$locale] = $labels;
            $this->assertCount(7, array_unique($labels), $locale);
        }

        $this->assertSame(['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'], $labelsPerLocale['nl']);
    }

    public function test_the_puzzle_is_named_in_the_language_of_the_visitor(): void
    {
        foreach (['nl' => ['Kat', 'de kat'], 'fr' => ['Chat', 'le chat'], 'de' => ['Katze', 'die Katze']] as $locale => [$name, $fullName]) {
            $this->withHeader('Accept-Language', $locale)->get(route('play'))->assertInertia(fn (Assert $page) => $page
                ->where('puzzle.name', $name)
                ->where('puzzle.fullName', $fullName));
        }
    }

    public function test_a_puzzle_without_translations_stays_dutch(): void
    {
        $puzzle = DailyPuzzle::today();

        foreach ([null, ['fr' => ['name' => 'Chat']]] as $translations) {
            $puzzle->update(['translations' => $translations]);

            $this->withHeader('Accept-Language', 'fr')->get(route('play'))->assertOk()->assertInertia(fn (Assert $page) => $page
                ->where('puzzle.name', 'Kat')
                ->where('puzzle.fullName', 'de kat'));
        }
    }

    public function test_the_migration_names_planned_puzzles_and_keeps_what_is_filled_in(): void
    {
        $empty = DailyPuzzle::today();
        $empty->update(['translations' => null]);
        $date = Date::parse('2026-12-30');
        $own = DailyPuzzle::store($date, (new PuzzleGenerator)->forDate($date), DailyPuzzle::SOURCE_AGENT);
        $own->update(['translations' => ['en' => ['name' => 'Mine', 'full_name' => 'the mine']]]);

        (require database_path('migrations/2026_12_30_000001_fill_in_puzzle_translations.php'))->up();

        $this->assertSame(FigureNames::for('Kat'), $empty->fresh()?->translations);
        $this->assertSame('Mine', $own->fresh()?->translations['en']['name'] ?? null);
        $this->assertSame(2, DB::table('daily_puzzles')->count());
    }

    public function test_every_figure_of_the_app_has_names_that_pass(): void
    {
        $design = (new PuzzleGenerator)->forDate(Date::today());

        foreach (FigureNames::figures() as $figure) {
            $checked = $this->withTranslations($design, FigureNames::for($figure));

            $this->assertSame([], $checked->problems(), $figure);
        }

        $this->assertCount(28, FigureNames::figures());
    }

    /**
     * @param  array{name?: string, full_name?: string}  $french
     */
    #[TestWith([[]])]
    #[TestWith([['name' => 'Chat']])]
    #[TestWith([['name' => '<b>Chat</b>', 'full_name' => 'le <b>Chat</b>']])]
    #[TestWith([['name' => 'Chat', 'full_name' => 'le chien']])]
    #[TestWith([['name' => 'Chat', 'full_name' => 'chat']])]
    #[TestWith([['name' => 'Chaaaaaaaaaaaaaaaaaaaaaaaaaaaaaat', 'full_name' => 'le chaaaaaaaaaaaaaaaaaaaaaaaaaaaaaat']])]
    public function test_a_design_needs_sound_translations(array $french): void
    {
        $design = (new PuzzleGenerator)->forDate(Date::today());

        $problems = $this->withTranslations($design, [...FigureNames::for('Kat'), 'fr' => $french])->problems();

        $this->assertCount(1, $problems);
        $this->assertStringContainsString('"fr"', $problems[0]);
    }

    public function test_every_language_has_the_same_texts_as_dutch(): void
    {
        $texts = fn (string $locale) => Arr::dot(collect(glob(lang_path("{$locale}/*.php")) ?: [])
            ->mapWithKeys(fn (string $file) => [basename($file, '.php') => require $file])
            ->all());
        $placeholders = function (string $text): array {
            preg_match_all('/:[a-z_]+/', $text, $matches);
            sort($matches[0]);

            return $matches[0];
        };
        $dutch = $texts('nl');
        $this->assertNotEmpty($dutch);

        foreach (['en', 'fr', 'es', 'de'] as $locale) {
            $other = $texts($locale);
            $this->assertSame(array_keys($dutch), array_keys($other), $locale);

            foreach ($dutch as $key => $text) {
                $this->assertNotSame('', trim($other[$key]), "{$locale} {$key}");
                $this->assertSame($placeholders($text), $placeholders($other[$key]), "{$locale} {$key}");
            }
        }
    }

    /**
     * @param  array<string, array<string, string>>  $translations
     */
    private function withTranslations(PuzzleDesign $design, array $translations): PuzzleDesign
    {
        return new PuzzleDesign(...[...get_object_vars($design), 'translations' => $translations]);
    }
}
