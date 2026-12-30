<?php

namespace App\Http\Controllers;

use App\Http\Middleware\SetLocale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class LanguageController extends Controller
{
    /**
     * From now on this device uses the chosen language instead of the one of the browser.
     */
    public function __invoke(Request $request): Response
    {
        $request->validate(['locale' => ['required', 'string', Rule::in(SetLocale::LOCALES)]]);

        Cookie::queue(Cookie::forever(SetLocale::COOKIE, $request->string('locale')->value()));

        // A whole new page, because the language of the document and its tags change as well.
        return Inertia::location(url()->previousPath() ?: '/');
    }
}
