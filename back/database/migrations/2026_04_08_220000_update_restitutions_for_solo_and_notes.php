<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('restitutions', function (Blueprint $table) {
            // Allow solo restitutions (no groupe)
            $table->foreignId('groupe_id')->nullable()->change();
            $table->foreignId('membre_groupe_id')->nullable()->change();
            // Add profil_id for solo restitutions
            $table->unsignedBigInteger('profil_id')->nullable()->after('membre_groupe_id');
            $table->foreign('profil_id')->references('id')->on('profils')->onDelete('cascade');
            // Add note for evaluator grading
            $table->float('note')->nullable()->after('description');
            // Add devoir_id to link restitution directly to devoir
            $table->unsignedBigInteger('devoir_id')->nullable()->after('profil_id');
            $table->foreign('devoir_id')->references('id')->on('devoirs')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('restitutions', function (Blueprint $table) {
            $table->dropForeign(['profil_id']);
            $table->dropColumn('profil_id');
            $table->dropForeign(['devoir_id']);
            $table->dropColumn('devoir_id');
            $table->dropColumn('note');
        });
    }
};
