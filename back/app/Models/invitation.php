<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class invitation extends Model
{
    /** @use HasFactory<\Database\Factories\InvitationFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'message',
        'type',
        'createur_mail',
        'email_destinataire',
        'role',
        'active',
        'confirmer',
        'devoir_id',
        'groupe_id',
        'user_id',
    ];

    protected $casts = [
        'active' => 'boolean',
        'confirmer' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relations ManyToOne
    public function devoir()
    {
        return $this->belongsTo(Devoir::class, 'devoir_id');
    }

    public function groupe()
    {
        return $this->belongsTo(Groupe::class, 'groupe_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function supplementInvitations()
    {
        return $this->hasMany(SupplementInvitation::class, 'invitation_id');
    }
}
