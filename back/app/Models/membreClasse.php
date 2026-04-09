<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class membreClasse extends Model
{
    /** @use HasFactory<\Database\Factories\MembreClasseFactory> */
    use HasFactory;

    protected $table = 'membre_classes';

    protected $fillable = [
        'classe_id',
        'profil_id',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations ManyToOne
    public function classe()
    {
        return $this->belongsTo(Classe::class, 'classe_id');
    }

    public function profil()
    {
        return $this->belongsTo(Profil::class, 'profil_id');
    }
}
