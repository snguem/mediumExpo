<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Staudenmeir\EloquentHasManyDeep\HasRelationships;

class restitution extends Model
{
    /** @use HasFactory<\Database\Factories\RestitutionFactory> */
    use HasFactory;
    use HasRelationships;

    protected $table = 'restitutions';

    protected $fillable = [
        'groupe_id',
        'membre_groupe_id',
        'profil_id',
        'devoir_id',
        'date',
        'description',
        'note',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
        'date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations ManyToOne
    public function groupe()
    {
        return $this->belongsTo(Groupe::class, 'groupe_id');
    }

    public function membreGroupe()
    {
        return $this->belongsTo(MembreGroupe::class, 'membre_groupe_id');
    }

    public function profil()
    {
        return $this->belongsTo(Profil::class, 'profil_id');
    }

    public function devoir()
    {
        return $this->belongsTo(Devoir::class, 'devoir_id');
    }

    // Relations OneToMany
    public function ressources()
    {
        return $this->hasMany(Ressource::class, 'restitution_id');
    }
}
