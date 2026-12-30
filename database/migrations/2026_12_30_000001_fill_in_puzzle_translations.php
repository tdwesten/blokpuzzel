<?php

use App\Puzzles\FigureNames;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Names the puzzles that were planned before there were translations. What is filled in stays.
     */
    public function up(): void
    {
        foreach (FigureNames::figures() as $figure) {
            DB::table('daily_puzzles')
                ->where('name', $figure)
                ->whereNull('translations')
                ->update(['translations' => json_encode(FigureNames::for($figure), JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE)]);
        }
    }

    public function down(): void
    {
        // The column goes with the migration before this one.
    }
};
