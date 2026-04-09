<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SupplementInvitation extends Model
{
    use HasFactory;

    protected $fillable = [
        'invitation_id',
        'classe_id',
    ];

    public function invitation()
    {
        return $this->belongsTo(Invitation::class);
    }

    public function classe()
    {
        return $this->belongsTo(Classe::class);
    }
}
