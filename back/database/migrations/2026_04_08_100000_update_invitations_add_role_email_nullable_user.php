<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            // Make user_id nullable — invitee may not have an account yet
            $table->foreignId('user_id')->nullable()->change();
            // Who is being invited (email address)
            $table->string('email_destinataire')->nullable()->after('createur_mail');
            // Role to assign when invitation is accepted
            $table->string('role')->nullable()->after('email_destinataire');
        });
    }

    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->dropColumn(['email_destinataire', 'role']);
            $table->foreignId('user_id')->nullable(false)->change();
        });
    }
};
