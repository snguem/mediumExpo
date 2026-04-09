<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('membre_groupes', function (Blueprint $table) {
            $table->id();
            $table->boolean('active')->default(true);
            $table->date('date_adhesion')->default(now());
            $table->float('note')->default(0)->min(0);
            $table->text('avis')->nullable();
            $table->foreignId('groupe_id')->constrained()->onDelete('cascade');
            $table->foreignId('profil_id')->constrained()->onDelete('cascade'); // etudiant
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('membre_groupes');
    }
};
