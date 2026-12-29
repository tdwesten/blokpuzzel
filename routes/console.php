<?php

use App\Console\Commands\DesignPuzzleCommand;
use App\Console\Commands\NotifyPuzzleCommand;
use Illuminate\Support\Facades\Schedule;

// Fills the days ahead. The later runs only do something when the earlier ones failed.
// A day takes at most three attempts of five minutes, so the lock outlives a run that needs every one.
Schedule::command(DesignPuzzleCommand::class)
    ->hourlyAt(5)
    ->between('18:00', '23:30')
    ->withoutOverlapping((int) config('blokpuzzel.days_ahead') * 15 + 30);

Schedule::command(NotifyPuzzleCommand::class)
    ->dailyAt((string) config('blokpuzzel.push.time'))
    ->timezone('Europe/Amsterdam')
    ->withoutOverlapping(60);
