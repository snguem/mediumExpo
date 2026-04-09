<?php

namespace App\Http\Controllers;

use App\Models\Classe;
use Illuminate\Http\Request;

class ClasseController extends Controller
{
    /**
     * Create a new classe
     * POST /api/classes/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'organisation_id' => 'required|integer|exists:organisations,id',
                'profil_id' => 'required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
            ]);

            $classe = Classe::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Classe créée avec succès',
                'data' => $classe,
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
     * Update a classe
     * PUT /api/classes/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $classe = Classe::findOrFail($id);

            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'organisation_id' => 'sometimes|required|integer|exists:organisations,id',
                'profil_id' => 'sometimes|required|integer|exists:profils,id',
                'active' => 'nullable|boolean',
            ]);

            $classe->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Classe mise à jour avec succès',
                'data' => $classe,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe non trouvée',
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
     * Get classe by ID
     * GET /api/classes/{id}/get
     */
    public function getId($id)
    {
        try {
            $classe = Classe::with([
                'organisation',
                'attache',
                'membreClasses.profil',
                'evaluateurClasses.profil',
                'devoirs',
                'classDevoirs'
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $classe,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe non trouvée',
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
     * Get all classes with pagination
     * GET /api/classes/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = max(0, (int) $request->get('page', 0));
            $size = max(1, (int) $request->get('size', 10));
            $sortRaw = $request->get('sort', 'id,desc');

            // Parse sort parameter safely (handle "field,dir" or "field,secondary,dir")
            $sortParts = explode(',', $sortRaw);
            $sortField = $sortParts[0] ?? 'id';
            $sortDirection = last($sortParts) === 'asc' ? 'asc' : 'desc';
            $allowedSortFields = ['id', 'name', 'code', 'created_at', 'updated_at', 'active'];
            if (!in_array($sortField, $allowedSortFields)) {
                $sortField = 'id';
            }

            $query = Classe::with(['organisation', 'attache']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('name')) {
                $query->where('name', 'like', '%' . $request->get('name') . '%');
            }
            if ($request->has('organisation_id')) {
                $query->where('organisation_id', $request->get('organisation_id'));
            }
            if ($request->has('profil_id')) {
                $query->where('profil_id', $request->get('profil_id'));
            }
            // Filter classes where the given profil is an evaluateur
            if ($request->has('evaluateur_profil_id')) {
                $evalProfilId = $request->get('evaluateur_profil_id');
                $query->whereHas('evaluateurClasses', function ($q) use ($evalProfilId) {
                    $q->where('profil_id', $evalProfilId);
                });
            }
            // Filter classes where the given profil is a student member
            if ($request->has('membre_profil_id')) {
                $membreProfilId = $request->get('membre_profil_id');
                $query->whereHas('membreClasses', function ($q) use ($membreProfilId) {
                    $q->where('profil_id', $membreProfilId);
                });
            }

            $total = $query->count();
            $classes = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $classes,
                'pagination' => [
                    'page' => $page,
                    'size' => $size,
                    'total' => $total,
                ],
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
     * Get all classes without pagination
     * GET /api/classes/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Classe::with(['organisation', 'attache']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('organisation_id')) {
                $query->where('organisation_id', $request->get('organisation_id'));
            }

            $classes = $query->get();

            return response()->json([
                'success' => true,
                'data' => $classes,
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
     * Count all classes
     * GET /api/classes/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = Classe::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('organisation_id')) {
                $query->where('organisation_id', $request->get('organisation_id'));
            }

            $count = $query->count();

            return response()->json([
                'success' => true,
                'count' => $count,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du comptage',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a classe
     * DELETE /api/classes/{id}/delete
     */
    public function delete($id)
    {
        try {
            $classe = Classe::findOrFail($id);
            $classe->delete();

            return response()->json([
                'success' => true,
                'message' => 'Classe supprimée avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe non trouvée',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get students in a classe (legacy method)
     * GET /api/classes/{id}/students
     */
    public function getStudents($id)
    {
        try {
            $classe = Classe::with('membreClasses.profil.user')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $classe->membreClasses,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe non trouvée',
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
     * Get assignments in a classe (legacy method)
     * GET /api/classes/{id}/devoirs
     */
    public function getDevoirs($id)
    {
        try {
            $classe = Classe::with('devoirs')->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $classe->devoirs,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Classe non trouvée',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
