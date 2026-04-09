<?php

namespace App\Http\Controllers;

use App\Models\Restitution;
use App\Models\Ressource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RestitutionController extends Controller
{
    /**
     * Create a new restitution (supports both solo and groupe)
     * POST /api/restitutions/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'groupe_id' => 'nullable|integer|exists:groupes,id',
                'membre_groupe_id' => 'nullable|integer|exists:membre_groupes,id',
                'profil_id' => 'nullable|integer|exists:profils,id',
                'devoir_id' => 'nullable|integer|exists:devoirs,id',
                'date' => 'required|date',
                'description' => 'nullable|string',
                'note' => 'nullable|numeric|min:0',
                'active' => 'nullable',
            ]);

            // FormData sends booleans as strings
            if (isset($validated['active'])) {
                $validated['active'] = filter_var($validated['active'], FILTER_VALIDATE_BOOLEAN);
            }

            $restitution = Restitution::create($validated);

            // Handle file uploads
            if ($request->hasFile('fichiers')) {
                foreach ($request->file('fichiers') as $file) {
                    $path = $file->store('restitutions', 'public');
                    Ressource::create([
                        'url' => '/storage/' . $path,
                        'type' => 'doc',
                        'restitution_id' => $restitution->id,
                        'active' => true,
                    ]);
                }
            }

            // Handle link submissions
            if ($request->has('liens')) {
                $liens = $request->input('liens');
                if (is_array($liens)) {
                    foreach ($liens as $lien) {
                        if (!empty($lien)) {
                            Ressource::create([
                                'url' => $lien,
                                'type' => 'lien',
                                'restitution_id' => $restitution->id,
                                'active' => true,
                            ]);
                        }
                    }
                }
            }

            $restitution->load(['groupe', 'membreGroupe.profil.user', 'profil.user', 'ressources']);

            return response()->json([
                'success' => true,
                'message' => 'Restitution créée avec succès',
                'data' => $restitution,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a restitution (supports file/link additions)
     * PUT /api/restitutions/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $restitution = Restitution::findOrFail($id);

            $validated = $request->validate([
                'groupe_id' => 'sometimes|nullable|integer|exists:groupes,id',
                'membre_groupe_id' => 'sometimes|nullable|integer|exists:membre_groupes,id',
                'profil_id' => 'sometimes|nullable|integer|exists:profils,id',
                'devoir_id' => 'sometimes|nullable|integer|exists:devoirs,id',
                'date' => 'sometimes|required|date',
                'description' => 'nullable|string',
                'note' => 'nullable|numeric|min:0',
                'active' => 'nullable',
            ]);

            if (isset($validated['active'])) {
                $validated['active'] = filter_var($validated['active'], FILTER_VALIDATE_BOOLEAN);
            }

            $restitution->update($validated);

            // Handle new file uploads
            if ($request->hasFile('fichiers')) {
                foreach ($request->file('fichiers') as $file) {
                    $path = $file->store('restitutions', 'public');
                    Ressource::create([
                        'url' => '/storage/' . $path,
                        'type' => 'doc',
                        'restitution_id' => $restitution->id,
                        'active' => true,
                    ]);
                }
            }

            // Handle new link submissions
            if ($request->has('liens')) {
                $liens = $request->input('liens');
                if (is_array($liens)) {
                    foreach ($liens as $lien) {
                        if (!empty($lien)) {
                            Ressource::create([
                                'url' => $lien,
                                'type' => 'lien',
                                'restitution_id' => $restitution->id,
                                'active' => true,
                            ]);
                        }
                    }
                }
            }

            // Handle deletion of existing resources
            if ($request->has('delete_ressource_ids')) {
                $deleteIds = $request->input('delete_ressource_ids');
                if (is_array($deleteIds)) {
                    Ressource::whereIn('id', $deleteIds)
                        ->where('restitution_id', $restitution->id)
                        ->delete();
                }
            }

            $restitution->load(['groupe', 'membreGroupe.profil.user', 'profil.user', 'ressources']);

            return response()->json([
                'success' => true,
                'message' => 'Restitution mise à jour avec succès',
                'data' => $restitution,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Restitution non trouvée',
            ], 404);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get restitution by ID
     * GET /api/restitutions/{id}/get
     */
    public function getId($id)
    {
        try {
            $restitution = Restitution::with([
                'groupe',
                'membreGroupe.profil.user',
                'profil.user',
                'devoir',
                'ressources'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $restitution,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Restitution non trouvée',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all restitutions with pagination
     * GET /api/restitutions/all
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = Restitution::with(['groupe', 'membreGroupe.profil.user', 'profil.user', 'ressources']);

            if ($request->has('active')) $query->where('active', $request->boolean('active'));
            if ($request->has('groupe_id')) $query->where('groupe_id', $request->get('groupe_id'));
            if ($request->has('membre_groupe_id')) $query->where('membre_groupe_id', $request->get('membre_groupe_id'));
            if ($request->has('profil_id')) $query->where('profil_id', $request->get('profil_id'));
            if ($request->has('devoir_id')) $query->where('devoir_id', $request->get('devoir_id'));

            $total = $query->count();
            $restitutions = $query->orderBy($sortField, $sortDirection)->skip($page * $size)->take($size)->get();

            return response()->json([
                'success' => true,
                'data' => $restitutions,
                'pagination' => ['page' => $page, 'size' => $size, 'total' => $total],
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all restitutions without pagination
     * GET /api/restitutions/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Restitution::with(['groupe', 'membreGroupe.profil.user', 'profil.user', 'ressources']);

            if ($request->has('active')) $query->where('active', $request->boolean('active'));
            if ($request->has('groupe_id')) $query->where('groupe_id', $request->get('groupe_id'));
            if ($request->has('membre_groupe_id')) $query->where('membre_groupe_id', $request->get('membre_groupe_id'));
            if ($request->has('profil_id')) $query->where('profil_id', $request->get('profil_id'));
            if ($request->has('devoir_id')) $query->where('devoir_id', $request->get('devoir_id'));

            return response()->json([
                'success' => true,
                'data' => $query->get(),
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Count all restitutions
     */
    public function countAll(Request $request)
    {
        try {
            $query = Restitution::query();
            if ($request->has('active')) $query->where('active', $request->boolean('active'));
            if ($request->has('groupe_id')) $query->where('groupe_id', $request->get('groupe_id'));
            if ($request->has('devoir_id')) $query->where('devoir_id', $request->get('devoir_id'));
            if ($request->has('profil_id')) $query->where('profil_id', $request->get('profil_id'));

            return response()->json(['success' => true, 'count' => $query->count()], 200);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur lors du comptage', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete a restitution
     */
    public function delete($id)
    {
        try {
            $restitution = Restitution::findOrFail($id);
            $restitution->delete();

            return response()->json([
                'success' => true,
                'message' => 'Restitution supprimée avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Restitution non trouvée',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
