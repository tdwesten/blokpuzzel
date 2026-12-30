<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Vite;
use Illuminate\Support\HtmlString;
use Tests\TestCase;

class ResponseHeadersTest extends TestCase
{
    use RefreshDatabase;

    /**
     * nginx answers 502 when the headers of a page do not fit in 4 kB. The page itself
     * already lists the files to load, so the headers do not have to.
     */
    public function test_the_files_to_preload_are_not_repeated_in_the_headers(): void
    {
        $this->swap(Vite::class, new class extends Vite
        {
            public function __invoke($entrypoints, $buildDirectory = null)
            {
                return new HtmlString('');
            }

            public function fonts($aliases = null)
            {
                return new HtmlString('');
            }

            public function reactRefresh()
            {
                return '';
            }

            public function preloadedAssets()
            {
                return ['https://example.com/build/assets/app.js' => ['rel="modulepreload"']];
            }
        });

        foreach (['home', 'play', 'family.create', 'family.join', 'login'] as $route) {
            $this->get(route($route))->assertOk()->assertHeaderMissing('Link');
        }
    }
}
