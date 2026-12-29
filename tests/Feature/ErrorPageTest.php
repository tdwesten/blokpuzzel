<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ErrorPageTest extends TestCase
{
    #[TestWith([403, 'Vul de code opnieuw in'])]
    #[TestWith([404, 'Deze pagina bestaat niet'])]
    #[TestWith([419, 'Je was even weg'])]
    #[TestWith([429, 'Dat ging te vaak'])]
    #[TestWith([500, 'Er ging iets mis'])]
    #[TestWith([503, 'We zijn zo terug'])]
    public function test_errors_are_explained_in_dutch(int $status, string $title): void
    {
        config(['app.debug' => false]);
        Route::get('kapot', fn () => abort($status));

        $this->get('kapot')->assertStatus($status)->assertSee("<h1>{$title}</h1>", false);
    }

    public function test_a_shared_link_with_a_missing_letter_is_explained(): void
    {
        $this->get('/doe-mee/VOSPETZO')->assertNotFound()->assertSee('Kijk of je hem helemaal hebt overgenomen.');
    }
}
