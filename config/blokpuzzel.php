<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Puzzle agent
    |--------------------------------------------------------------------------
    |
    | The AI agent that thinks up the puzzle of the day. The provider is one of
    | those in config/ai.php and needs its API key in the environment. Without
    | a key the app makes a puzzle itself, so there is one every day.
    |
    */

    'agent' => [
        'provider' => env('PUZZLE_AGENT_PROVIDER', 'anthropic'),
        'model' => env('PUZZLE_AGENT_MODEL', 'claude-opus-5-6'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Days ahead
    |--------------------------------------------------------------------------
    |
    | How many days from tomorrow the agent keeps a puzzle ready, so there is
    | time to look at them and replace one.
    |
    */

    'days_ahead' => 14,

    /*
    |--------------------------------------------------------------------------
    | Notifications
    |--------------------------------------------------------------------------
    |
    | Web push when the puzzle of the day is ready. Without the VAPID keys and
    | subject the app offers no notifications. `php artisan push:keys` makes a
    | pair. The time is Dutch time.
    |
    */

    'push' => [
        'public_key' => env('VAPID_PUBLIC_KEY'),
        'private_key' => env('VAPID_PRIVATE_KEY'),
        'subject' => env('VAPID_SUBJECT'),
        'time' => env('PUZZLE_NOTIFY_TIME', '08:00'),
    ],

];
