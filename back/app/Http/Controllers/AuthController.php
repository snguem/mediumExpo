<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller {

    public function register(Request $request){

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
            'password' => Hash::make($request->password)
        ]);

        // connexion automatique après inscription
        $token = Auth::guard('api')->login($user);

        return $this->respondWithToken($token, $user);
    }

    public function login(Request $request){
        $credentials = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        if (! $token = Auth::guard('api')->attempt($credentials)) {
            return response()->json([
                'success' => false,
                'status' => 401,
                'message' => 'Identifiants ou mot de passe incorrects',
            ], 401);
        }

        return $this->respondWithToken($token, Auth::guard('api')->user());
    }

    public function profile()
    {
        return response()->json(Auth::guard('api')->user());
    }

    public function logout()
    {
        Auth::guard('api')->logout();
        return response()->json(['message' => 'Déconnexion réussie']);
    }

    protected function respondWithToken($token, $user)
    {
        $payload = [
            'id' => $user->id,
            'name' => $user->name,
            'expireDate' => auth('api')->factory()->getTTL() * 60,
            'code' => $user->code,
            'active' => $user->active,
            'username' => $user->email,
            'access' => [$user->role ?? 'student'],
            'token' => $token,
            'token_type' => 'bearer',
            'username' => $user->email,
        ];

        return response()->json([
            'success' => true,
            'status' => 200,
            'message' => 'Authentification reussie',
            'payload' => $payload
        ]);
    }
}
