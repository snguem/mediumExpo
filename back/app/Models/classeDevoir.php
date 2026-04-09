<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class classeDevoir extends Model
{
    /** @use HasFactory<\Database\Factories\ClasseDevoirFactory> */
    use HasFactory;

    protected $table = 'classe_devoirs';

    protected $fillable = [
        'classe_id',
        'devoir_id',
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

    public function devoir()
    {
        return $this->belongsTo(Devoir::class, 'devoir_id');
    }
}
