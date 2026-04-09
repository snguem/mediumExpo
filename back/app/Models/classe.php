<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use Staudenmeir\EloquentHasManyDeep\HasRelationships;
use Staudenmeir\EloquentHasManyDeep\HasManyDeep;
use Illuminate\Support\Str;

class classe extends Model
{
    /** @use HasFactory<\Database\Factories\ClasseFactory> */
    use HasFactory;
    use HasRelationships;

    
    protected $fillable = [
        'name',
        'organisation_id',
        'profil_id',
        'active',
    ];

    protected static function booted()
    {
        static::creating(function ($classe) {
            $code = strtoupper(Str::random(6));
            // Correction de l'appel de classe ici
            while (self::where('code', $code)->exists()) {
                $code = strtoupper(Str::random(6));
            }
            $classe->code = "CL-" . $code;
        });
    }


    public function devoirs(){
        return $this->belongsToMany(devoir::class, 'classe_devoirs');
    }
    
    public function etudiants(){
        return $this->belongsToMany(User::class, "membre_classe");
    }
    
    public function attache(){
        // return $this->hasManyDeep(User::class, ["classe_annee_scolaires"]);
        return $this->belongsTo(Profil::class, "profil_id");
    }

    public function organisation(){
        return $this->belongsTo(Organisation::class);
    }

    public function membreClasses()
    {
        return $this->hasMany(membreClasse::class, 'classe_id');
    }

    public function evaluateurClasses()
    {
        return $this->hasMany(evaluateur_classe::class, 'classe_id');
    }

    public function classDevoirs()
    {
        return $this->hasMany(ClasseDevoir::class, 'classe_id');
    }
}
