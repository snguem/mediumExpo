<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class profil extends Model
{
    /** @use HasFactory<\Database\Factories\ProfilFactory> */
    use HasFactory;

    protected $table = 'profils';

    protected $fillable = [
        'user_id',
        'organisation_id',
        'role',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations ManyToOne
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function organisation()
    {
        return $this->belongsTo(Organisation::class, 'organisation_id');
    }

    // Relations OneToMany
    public function classes()
    {
        return $this->hasMany(Classe::class, 'profil_id');
    }

    public function membreClasses()
    {
        return $this->hasMany(MembreClasse::class, 'profil_id');
    }

    public function membreGroupes()
    {
        return $this->hasMany(MembreGroupe::class, 'profil_id');
    }

    public function devoirs()
    {
        return $this->hasMany(Devoir::class, 'profil_id');
    }

    public function evaluateurClasses()
    {
        return $this->hasMany(evaluateur_classe::class, 'profil_id');
    }
}
