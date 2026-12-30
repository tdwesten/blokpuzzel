<?php

use App\Http\Controllers\Families\FamilyController;
use App\Http\Controllers\Families\JoinController;
use App\Http\Controllers\Families\PlayerController;
use App\Http\Controllers\LanguageController;
use App\Http\Controllers\PlayController;
use App\Http\Controllers\PushSubscriptionController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PlayController::class, 'home'])->name('home');
Route::get('spelen', [PlayController::class, 'show'])->name('play');
Route::post('spelen/af', [PlayController::class, 'store'])->name('play.finished');
Route::post('taal', LanguageController::class)->name('language');

// Each limit has its own prefix: without one, all throttled routes share a counter per address.
Route::middleware('throttle:30,1,push')->group(function () {
    Route::post('meldingen', [PushSubscriptionController::class, 'store'])->name('push.store');
    Route::delete('meldingen', [PushSubscriptionController::class, 'destroy'])->name('push.destroy');
});

Route::name('family.')->group(function () {
    Route::get('familie', [FamilyController::class, 'show'])->name('show');
    Route::post('familie', [FamilyController::class, 'store'])->middleware('throttle:10,60,family')->name('store');
    Route::get('familie/beginnen', [FamilyController::class, 'create'])->name('create');
    Route::get('familie/code', [FamilyController::class, 'code'])->name('code');

    Route::get('familie/meedoen', [JoinController::class, 'create'])->name('join');
    Route::post('familie/meedoen', [JoinController::class, 'store'])->name('join.store');
    Route::get('doe-mee/{code}', [JoinController::class, 'link'])->where('code', '[A-Za-z]{9}')->name('link');

    Route::get('familie/wie', [PlayerController::class, 'index'])->name('who');
    Route::post('familie/wie', [PlayerController::class, 'store'])->name('who.store');
    Route::post('familie/wie/{player}', [PlayerController::class, 'choose'])->name('who.choose');
    Route::post('familie/spelers', [PlayerController::class, 'add'])->name('players.add');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

if (app()->isLocal()) {
    // The components in all their states, next to the design. Not part of the app.
    Route::inertia('onderdelen/{sheet}', 'components')->whereIn('sheet', ['velden', 'knoppen', 'keuzeblokjes', 'bak', 'taalkeuze'])->name('components');
}

require __DIR__.'/settings.php';
