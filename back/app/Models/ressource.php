<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ressource extends Model
{
    /** @use HasFactory<\Database\Factories\RessourceFactory> */
    use HasFactory;

    protected $table = 'ressources';

    protected $fillable = [
        'url',
        'type',
        'devoir_id',
        'restitution_id',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations ManyToOne
    public function devoir()
    {
        return $this->belongsTo(Devoir::class, 'devoir_id');
    }

    public function restitution()
    {
        return $this->belongsTo(Restitution::class, 'restitution_id');
    }
}
