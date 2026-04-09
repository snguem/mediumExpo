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
        Schema::create('invitations', function (Blueprint $table) {
            $table->id();
            // titre de l'invitation (ex: invitation à rejoindre le groupe de devoir X, invitation à rejoindre la classe Y, etc.)
            $table->string('name');
            $table->text('message')->nullable();
            $table->enum('type', ['groupe', 'classe', 'devoir'])->nullable();
            //  le mail du créateur de l'invitation (professeur ou étudiant ou attache) pour pouvoir envoyer des notifications
            $table->string('createur_mail')->nullable();
            $table->boolean('active')->default(true);
            $table->boolean('confirmer')->default(false);
            // le devoir auquel l'invitation est liée -> etudiant ou professeur
            $table->foreignId('devoir_id')->nullable()->constrained()->onDelete('cascade');
            // le groupe auquel l'invitation est liée -> etudiant
            $table->foreignId('groupe_id')->nullable()->constrained()->onDelete('cascade');
            // le professeur ou l'étudiant qui est invité
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invitations');
    }
};
