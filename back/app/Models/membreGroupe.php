<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class membreGroupe extends Model
{
    /** @use HasFactory<\Database\Factories\MembreGroupeFactory> */
    use HasFactory;

    protected $table = 'membre_groupes';

    protected $fillable = [
        'groupe_id',
        'profil_id',
        'active',
        'date_adhesion',
        'note',
        'avis',
    ];

    protected $casts = [
        'active' => 'boolean',
        'date_adhesion' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations ManyToOne
    public function groupe()
    {
        return $this->belongsTo(Groupe::class, 'groupe_id');
    }

    public function profil()
    {
        return $this->belongsTo(Profil::class, 'profil_id');
    }

    // Relations OneToMany
    public function restitutions()
    {
        return $this->hasMany(Restitution::class, 'membre_groupe_id');
    }
}
