<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class userController extends Controller
{
    public function createAttache(Request $request){

        $request->validate([
            'name' => 'required|max:30',
            'email' => 'required|email|max:255|unique:users',
            'password' => 'required|min:6',
            ],
            [
            'name.required' => 'Le nom complet est obligatoire.',
            'name.max'      => 'Le nom ne peut pas dépasser 30 caractères.',

            'email.required' => 'L\'email est obligatoire.',
            'email.email'    => 'L\'email n\'est pas valide.',
            'email.unique'   => 'L\'email est déjà utilisée par un autre compte.',

            'password.required' => 'Le mot de passe est obligatoire.',
            'password.min'      => 'Le mot de passe doit contenir au minimum 6 caractères.',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'student'
        ]);

        // connexion automatique après inscription
        $token = Auth::guard('api')->login($user);

        return $this->respondWithToken($token, $user);
    }

}
