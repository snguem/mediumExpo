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
        Schema::create('restitutions', function (Blueprint $table) {
            $table->id();
            $table->boolean('active')->default(true);
            $table->date('date')->default(now());
            $table->text('description')->nullable();
            // le groupe qui restitue et le membre du groupe qui restitue
            $table->foreignId('groupe_id')->constrained()->onDelete('cascade');
            $table->foreignId('membre_groupe_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('restitutions');
    }
};
