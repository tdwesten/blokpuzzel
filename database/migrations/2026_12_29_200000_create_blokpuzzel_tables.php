<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_puzzles', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->string('name');
            $table->string('full_name');
            $table->string('theme');
            $table->json('map');
            $table->json('colors');
            $table->json('rotations');
            $table->json('eyes');
            $table->json('mouth')->nullable();
            $table->string('source');
            $table->timestamps();
        });

        Schema::create('families', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 9)->unique();
            $table->timestamps();
        });

        Schema::create('players', function (Blueprint $table) {
            $table->id();
            $table->foreignId('family_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('color');
            $table->json('figures');
            $table->timestamps();

            $table->unique(['family_id', 'color']);
        });

        Schema::create('solves', function (Blueprint $table) {
            $table->id();
            $table->foreignId('player_id')->constrained()->cascadeOnDelete();
            $table->foreignId('daily_puzzle_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['player_id', 'daily_puzzle_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('solves');
        Schema::dropIfExists('players');
        Schema::dropIfExists('families');
        Schema::dropIfExists('daily_puzzles');
    }
};
