<?php

namespace App\Http\Controllers;

use App\Models\SupplementInvitation;
use Illuminate\Http\Request;

class SupplementInvitationController extends Controller
{
    /**
     * Create a supplement invitation (link between invitation and classe)
     * POST /api/supplement-invitations/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'invitation_id' => 'required|integer|exists:invitations,id',
                'classe_id'     => 'required|integer|exists:classes,id',
            ]);

            $supplement = SupplementInvitation::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'SupplementInvitation créé avec succès',
                'data'    => $supplement,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a supplement invitation
     * PUT /api/supplement-invitations/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $supplement = SupplementInvitation::findOrFail($id);

            $validated = $request->validate([
                'invitation_id' => 'sometimes|required|integer|exists:invitations,id',
                'classe_id'     => 'sometimes|required|integer|exists:classes,id',
            ]);

            $supplement->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'SupplementInvitation mis à jour avec succès',
                'data'    => $supplement,
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Non trouvé'], 404);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'message' => 'Erreur de validation', 'errors' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get supplement invitation by ID
     * GET /api/supplement-invitations/{id}/get
     */
    public function getId($id)
    {
        try {
            $supplement = SupplementInvitation::with(['invitation', 'classe'])->findOrFail($id);
            return response()->json(['success' => true, 'data' => $supplement]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Non trouvé'], 404);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get all supplement invitations with optional filters
     * GET /api/supplement-invitations/all
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 100000);
            $sort = $request->get('sort', 'id,desc');

            [$sortField, $sortDirection] = explode(',', $sort);

            $query = SupplementInvitation::with(['invitation', 'classe']);

            if ($request->has('invitation_id')) {
                $query->where('invitation_id', $request->get('invitation_id'));
            }
            if ($request->has('classe_id')) {
                $query->where('classe_id', $request->get('classe_id'));
            }

            $total = $query->count();
            $items = $query->orderBy($sortField, $sortDirection)->skip($page * $size)->take($size)->get();

            return response()->json([
                'success' => true,
                'data'    => $items,
                'pagination' => ['page' => $page, 'size' => $size, 'total' => $total],
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get all supplement invitations as list (no pagination)
     * GET /api/supplement-invitations/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = SupplementInvitation::with(['invitation', 'classe']);

            if ($request->has('invitation_id')) {
                $query->where('invitation_id', $request->get('invitation_id'));
            }

            return response()->json(['success' => true, 'data' => $query->get()]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Count all supplement invitations
     * GET /api/supplement-invitations/count-all
     */
    public function countAll(Request $request)
    {
        try {
            return response()->json(['success' => true, 'data' => SupplementInvitation::count()]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete a supplement invitation
     * DELETE /api/supplement-invitations/{id}/delete
     */
    public function delete($id)
    {
        try {
            SupplementInvitation::findOrFail($id)->delete();
            return response()->json(['success' => true, 'message' => 'Supprimé avec succès']);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Non trouvé'], 404);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur', 'error' => $e->getMessage()], 500);
        }
    }
}
