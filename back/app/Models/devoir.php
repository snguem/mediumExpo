<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use Staudenmeir\EloquentHasManyDeep\HasRelationships;
use Staudenmeir\EloquentHasManyDeep\HasManyDeep;
use Illuminate\Support\Str;

class devoir extends Model
{
    /** @use HasFactory<\Database\Factories\DevoirFactory> */
    use HasFactory;
    use HasRelationships;



    protected $fillable = [
        'name',
        'description',
        'active',
        'clos',
        'type',
        'dateDebut',
        'dateFin',
        'profil_id',
    ];

    protected $casts = [
        'active' => 'boolean',
        'clos' => 'boolean',
        'dateDebut' => 'date',
        'dateFin' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];


    protected static function booted(){
        static::creating(function ($devoir) {
            $code = strtoupper(Str::random(6));
            while (self::where('code', $code)->exists()) {
                $code = strtoupper(Str::random(6));
            }
            $devoir->code = "DV-" . $code;
        });
    }

    public function evaluateur(){
        return $this->belongsTo(Profil::class, "profil_id");
    }

    public function classes(){
        return $this->belongsToMany(classe::class, 'classe_devoirs');
    }

    public function classDevoirs()
    {
        return $this->hasMany(ClasseDevoir::class, 'devoir_id');
    }

    public function groupes(){
        return $this->hasMany(Groupe::class);
    }

    public function ressources(){
        return $this->hasMany(Ressource::class);
    }

    public function restitutions(){
        return $this->hasMany(Restitution::class, 'devoir_id');
    }

}
