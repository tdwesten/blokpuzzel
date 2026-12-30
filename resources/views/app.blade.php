<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        {{-- For link previews, which do not run JavaScript. The code of a family never ends up in here. --}}
        @php
            $joining = in_array($page['component'], ['family/join', 'family/who'], true);
            $text = $joining ? 'preview.join' : 'preview.app';
            $file = $joining ? 'doe-mee.png' : 'blokpuzzel.png';
            // Dutch until there is a picture in this language.
            $translated = 'og/'.app()->getLocale().'/'.$file;
            $preview = [
                'title' => __("{$text}.title"),
                'description' => __("{$text}.description"),
                'url' => route($joining ? 'family.join' : 'home'),
                'image' => asset(file_exists(public_path($translated)) ? $translated : 'og/'.$file),
                'alt' => __("{$text}.alt"),
            ];
        @endphp
        <meta name="description" content="{{ $preview['description'] }}">
        <meta property="og:site_name" content="Blokpuzzel">
        <meta property="og:locale" content="{{ __('preview.locale') }}">
        <meta property="og:type" content="website">
        <meta property="og:title" content="{{ $preview['title'] }}">
        <meta property="og:description" content="{{ $preview['description'] }}">
        <meta property="og:url" content="{{ $preview['url'] }}">
        <meta property="og:image" content="{{ $preview['image'] }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="{{ $preview['alt'] }}">
        <meta name="twitter:card" content="summary_large_image">

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- As an app on the home screen. With credentials, because a preview can be behind a login. --}}
        <link rel="manifest" href="/{{ app()->isLocale('nl') ? 'manifest' : 'manifest.'.app()->getLocale() }}.webmanifest" crossorigin="use-credentials">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-title" content="Blokpuzzel">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        {{-- Only the app uses the whole screen, see --safe-top in app.css. A browser keeps its own edges. --}}
        <script>
            if (navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
                document.querySelector('meta[name=viewport]').content += ', viewport-fit=cover';
            }
        </script>

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
