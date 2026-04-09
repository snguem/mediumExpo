<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use Staudenmeir\EloquentHasManyDeep\HasRelationships;
use Staudenmeir\EloquentHasManyDeep\HasManyDeep;
use Illuminate\Support\Str;

class groupe extends Model
{
    /** @use HasFactory<\Database\Factories\GroupeFactory> */
    use HasFactory;
    use HasRelationships;

    protected $fillable = [
        'name',
        'active',
        'note',
        'avis',
        'devoir_id',
    ];

    
    protected static function booted(){
        static::creating(function ($groupe) {
            $code = strtoupper(Str::random(6));
            while (Groupe::where('code', $code)->exists()) {
                $code = strtoupper(Str::random(6));
            }
            $groupe->code = "GR-" . $code;
        });
    }
    

    public function restitution(){
        return $this->hasOne(Restitution::class);
    }

    public function devoir(){
        return $this->belongsTo(Devoir::class);
    }

    public function membreGroupes()
    {
        return $this->hasMany(MembreGroupe::class, 'groupe_id');
    }

    public function restitutions()
    {
        return $this->hasMany(Restitution::class, 'groupe_id');
    }

    public function invitations(){
        return $this->hasMany(Invitation::class);
    }

}
