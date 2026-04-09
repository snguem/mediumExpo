<?php

namespace App\Http\Controllers;

use App\Models\Organisation;
use App\Models\Profil;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class OrganisationController extends Controller
{
    /**
     * Create a new organisation
     * POST /api/organisations/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'logo' => 'nullable|string',
                'active' => 'nullable|boolean',
            ]);

            $organisation = Organisation::create($validated);

            // Créer le profil admin pour l'utilisateur authentifié
            Profil::create([
                'user_id' => Auth::guard('api')->id(),
                'organisation_id' => $organisation->id,
                'role' => 'admin',
                'active' => true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Organisation créée avec succès',
                'data' => $organisation,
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
     * Update an organisation
     * PUT /api/organisations/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $organisation = Organisation::findOrFail($id);

            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'logo' => 'nullable|string',
                'active' => 'nullable|boolean',
            ]);

            $organisation->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Organisation mise à jour avec succès',
                'data' => $organisation,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Organisation non trouvée',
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
     * Get organisation by ID
     * GET /api/organisations/{id}/get
     */
    public function getId($id)
    {
        try {
            $organisation = Organisation::with(['profils', 'classes'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $organisation,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Organisation non trouvée',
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
     * Get all organisations with pagination
     * GET /api/organisations/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = Organisation::query();

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('name')) {
                $query->where('name', 'like', '%' . $request->get('name') . '%');
            }

            $total = $query->count();
            $organisations = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $organisations,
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
     * Get all organisations with pagination
     * GET /api/organisations/all/user/{userId}?page=1&size=10&sort=id,desc
     */
    public function getAllByUserId(Request $request, $userId)
    {
        try {
            // Cast explicite en entier pour éviter les calculs bizarres avec skip/take
            $page = (int) $request->get('page', 0);
            $size = (int) $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Sécurité sur le parsing du sort (évite Undefined Array Key)
            $sortParts = explode(',', $sort);
            $sortField = $sortParts[0] ?? 'id';
            $sortDirection = $sortParts[1] ?? 'desc';

            // Validation des paramètres de tri pour éviter l'injection SQL
            $allowedSortFields = ['id', 'name', 'code', 'active', 'created_at', 'updated_at'];
            $sortField = in_array($sortField, $allowedSortFields) ? $sortField : 'id';
            $allowedDirections = ['asc', 'desc'];
            $sortDirection = in_array(strtolower($sortDirection), $allowedDirections) ? $sortDirection : 'desc';

            // Construction de la requête avec la relation
            $query = Organisation::query()->whereHas('profils', function ($q) use ($userId) {
                $q->where('user_id', $userId);
                })
                ->with(['profils' => function ($q) use ($userId) {
                    $q->where('user_id', $userId);
            }]);

            // Filtres optionnels
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('name')) {
                $query->where('name', 'like', '%' . $request->get('name') . '%');
            }

            $total = $query->count();

            $organisations = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            $organisations->map(function ($org) {
                $org->user_profil = $org->profils->first();
                unset($org->profils); 
                return $org;
            });

            return response()->json([
                'success' => true,
                'data' => $organisations,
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
                // Optionnel : utile pour le dev à Dakar ;)
                // 'trace' => $e->getTraceAsString() 
            ], 500);
        }
    }

    /**
     * Get all organisations without pagination
     * GET /api/organisations/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Organisation::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }

            $organisations = $query->get();

            return response()->json([
                'success' => true,
                'data' => $organisations,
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
     * Count all organisations
     * GET /api/organisations/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = Organisation::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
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
     * Delete an organisation
     * DELETE /api/organisations/{id}/delete
     */
    public function delete($id)
    {
        try {
            $organisation = Organisation::findOrFail($id);
            $organisation->delete();

            return response()->json([
                'success' => true,
                'message' => 'Organisation supprimée avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Organisation non trouvée',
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
