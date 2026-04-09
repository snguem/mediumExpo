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
        Schema::create('ressources', function (Blueprint $table) {
            $table->id();
            $table->boolean('active')->default(true);
            $table->string('url');
            $table->enum('type', ['doc', 'lien', 'other'])->default('other');
            $table->foreignId('devoir_id')->nullable()->constrained()->onDelete('cascade');         
            $table->foreignId('restitution_id')->nullable()->constrained()->onDelete('cascade');  
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ressources');
    }
};
