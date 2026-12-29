{{-- Stands on its own: it also has to work when the build or the database does not. --}}
<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="robots" content="noindex">
        <title>@yield('title') - Blokpuzzel</title>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <style>
            body { box-sizing: border-box; min-height: 100vh; margin: 0; padding: 32px 24px; display: grid; place-content: center; justify-items: center; text-align: center; background: #4347c9; color: #fff; font: 500 20px/1.4 Rubik, ui-rounded, system-ui, sans-serif; }
            img { width: 96px; height: 96px; }
            h1 { margin: 24px 0 0; font-size: 40px; line-height: 1.1; font-weight: 800; }
            p { max-width: 26em; margin: 12px 0 28px; }
            a { padding: 18px 32px; border-radius: 20px; background: #fff; color: #1d1d3a; box-shadow: 0 5px #262985; font-weight: 700; text-decoration: none; }
            a:focus-visible { outline: 4px solid #ffcb1f; outline-offset: 4px; }
        </style>
    </head>
    <body>
        <img src="/favicon.svg" alt="">
        <h1>@yield('title')</h1>
        <p>@yield('message')</p>
        {{-- Inertia shows an error in a frame, so leave that. --}}
        <a href="@yield('href', '/')" target="_top">@yield('action', __('errors.home'))</a>
    </body>
</html>
