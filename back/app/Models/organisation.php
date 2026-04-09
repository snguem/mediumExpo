<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class organisation extends Model
{
    /** @use HasFactory<\Database\Factories\OrganisationFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'logo',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected static function booted()
    {
        static::creating(function ($organisation) {
            $code = strtoupper(Str::random(6));
            while (self::where('code', $code)->exists()) {
                $code = strtoupper(Str::random(6));
            }
            $organisation->code = "ORG-" . $code;
        });
    }

    // Relations
    public function profils()
    {
        return $this->hasMany(Profil::class, 'organisation_id');
    }

    public function classes()
    {
        return $this->hasMany(Classe::class, 'organisation_id');
    }
}
