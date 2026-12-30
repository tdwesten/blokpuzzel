<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * The language follows the browser, unless another one was chosen on this device.
 */
class SetLocale
{
    public const LOCALES = ['nl', 'en', 'fr', 'es', 'de'];

    /** The chosen language. Not encrypted, because this runs before cookies are decrypted. */
    public const COOKIE = 'blokpuzzel_language';

    /** Without a header, as with most link previews. */
    private const WITHOUT_PREFERENCE = 'nl';

    /** For somebody who reads none of the five. */
    private const OTHER_LANGUAGES = 'en';

    public function handle(Request $request, Closure $next): Response
    {
        App::setLocale($this->localeFor($request));

        $response = $next($request);
        $response->headers->set('Vary', 'Accept-Language, Cookie', false);

        return $response;
    }

    private function localeFor(Request $request): string
    {
        $chosen = $request->cookies->get(self::COOKIE);

        if (in_array($chosen, self::LOCALES, true)) {
            return $chosen;
        }

        if (array_diff($request->getLanguages(), ['*']) === []) {
            return self::WITHOUT_PREFERENCE;
        }

        // The first one is what Symfony answers when nothing matches.
        return $request->getPreferredLanguage(array_values(array_unique([self::OTHER_LANGUAGES, ...self::LOCALES])))
            ?? self::OTHER_LANGUAGES;
    }
}
