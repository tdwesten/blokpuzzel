<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * The language follows the browser. There is nothing to choose and nothing is remembered.
 */
class SetLocale
{
    public const LOCALES = ['nl', 'en', 'fr', 'es', 'de'];

    /** Without a header, as with most link previews. */
    private const WITHOUT_PREFERENCE = 'nl';

    /** For somebody who reads none of the five. */
    private const OTHER_LANGUAGES = 'en';

    public function handle(Request $request, Closure $next): Response
    {
        App::setLocale($this->localeFor($request));

        $response = $next($request);
        $response->headers->set('Vary', 'Accept-Language', false);

        return $response;
    }

    private function localeFor(Request $request): string
    {
        if (array_diff($request->getLanguages(), ['*']) === []) {
            return self::WITHOUT_PREFERENCE;
        }

        // The first one is what Symfony answers when nothing matches.
        return $request->getPreferredLanguage(array_values(array_unique([self::OTHER_LANGUAGES, ...self::LOCALES])))
            ?? self::OTHER_LANGUAGES;
    }
}
