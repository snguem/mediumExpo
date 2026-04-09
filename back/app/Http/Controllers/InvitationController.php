<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\profil;
use App\Models\classe;
use App\Models\evaluateur_classe;
use App\Models\membreClasse;
use App\Models\membreGroupe;
use App\Models\groupe;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InvitationController extends Controller
{
    /**
     * Create a new invitation
     * POST /api/invitations/create
     */
    public function create(Request $request)
    {
        try {
            $validated = $request->validate([
                'name'               => 'required|string|max:255',
                'message'            => 'nullable|string',
                'type'               => 'nullable|string',
                'createur_mail'      => 'nullable|string|email',
                'email_destinataire' => 'nullable|string|email',
                'role'               => 'nullable|string',
                'devoir_id'          => 'nullable|integer|exists:devoirs,id',
                'groupe_id'          => 'nullable|integer|exists:groupes,id',
                'user_id'            => 'nullable|integer|exists:users,id',
                'active'             => 'nullable|boolean',
                'confirmer'          => 'nullable|boolean',
            ]);

            $invitation = Invitation::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Invitation créée avec succès',
                'data' => $invitation,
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
     * Update an invitation
     * PUT /api/invitations/{id}/update
     */
    public function update(Request $request, $id)
    {
        try {
            $invitation = Invitation::findOrFail($id);

            $validated = $request->validate([
                'name'               => 'sometimes|required|string|max:255',
                'message'            => 'nullable|string',
                'type'               => 'nullable|string',
                'createur_mail'      => 'nullable|string|email',
                'email_destinataire' => 'nullable|string|email',
                'role'               => 'nullable|string',
                'devoir_id'          => 'nullable|integer|exists:devoirs,id',
                'groupe_id'          => 'nullable|integer|exists:groupes,id',
                'user_id'            => 'nullable|integer|exists:users,id',
                'active'             => 'nullable|boolean',
                'confirmer'          => 'nullable|boolean',
            ]);

            $invitation->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Invitation mise à jour avec succès',
                'data' => $invitation,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Invitation non trouvée',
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
     * Get invitation by ID
     * GET /api/invitations/{id}/get
     */
    public function getId($id)
    {
        try {
            $invitation = Invitation::with([
                'devoir',
                'groupe',
                'user',
                'supplementInvitations.classe.organisation',
            ])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $invitation,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Invitation non trouvée',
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
     * Get all invitations with pagination
     * GET /api/invitations/all?page=1&size=10&sort=id,desc
     */
    public function getAll(Request $request)
    {
        try {
            $page = $request->get('page', 0);
            $size = $request->get('size', 10);
            $sort = $request->get('sort', 'id,desc');

            // Parse sort parameter
            [$sortField, $sortDirection] = explode(',', $sort);

            $query = Invitation::with(['devoir', 'groupe', 'user', 'supplementInvitations.classe']);

            // Apply filters if provided
            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('confirmer')) {
                $query->where('confirmer', $request->boolean('confirmer'));
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }
            if ($request->has('groupe_id')) {
                $query->where('groupe_id', $request->get('groupe_id'));
            }
            if ($request->has('user_id')) {
                $query->where('user_id', $request->get('user_id'));
            }
            if ($request->has('email_destinataire')) {
                $query->where('email_destinataire', $request->get('email_destinataire'));
            }

            $total = $query->count();
            $invitations = $query
                ->orderBy($sortField, $sortDirection)
                ->skip($page * $size)
                ->take($size)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $invitations,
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
     * Get all invitations without pagination
     * GET /api/invitations/all-list
     */
    public function getAllList(Request $request)
    {
        try {
            $query = Invitation::with(['devoir', 'groupe', 'user', 'supplementInvitations.classe']);

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('confirmer')) {
                $query->where('confirmer', $request->boolean('confirmer'));
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }
            if ($request->has('groupe_id')) {
                $query->where('groupe_id', $request->get('groupe_id'));
            }
            if ($request->has('email_destinataire')) {
                $query->where('email_destinataire', $request->get('email_destinataire'));
            }

            $invitations = $query->get();

            return response()->json([
                'success' => true,
                'data' => $invitations,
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
     * Count all invitations
     * GET /api/invitations/count-all
     */
    public function countAll(Request $request)
    {
        try {
            $query = Invitation::query();

            if ($request->has('active')) {
                $query->where('active', $request->boolean('active'));
            }
            if ($request->has('confirmer')) {
                $query->where('confirmer', $request->boolean('confirmer'));
            }
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }
            if ($request->has('devoir_id')) {
                $query->where('devoir_id', $request->get('devoir_id'));
            }
            if ($request->has('groupe_id')) {
                $query->where('groupe_id', $request->get('groupe_id'));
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
     * Accept an invitation — creates profil + class links for the authenticated user
     * POST /api/invitations/{id}/accept
     */
    public function accept($id)
    {
        try {
            $user = Auth::guard('api')->user();
            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Non authentifié'], 401);
            }

            $invitation = Invitation::with('supplementInvitations.classe.organisation')->findOrFail($id);

            if ($invitation->confirmer) {
                return response()->json(['success' => false, 'message' => 'Invitation déjà traitée'], 422);
            }

            // Map frontend role to backend role
            $roleMap = [
                'GESTIONNAIRE' => 'gestionaire',
                'PROFESSEUR'   => 'evaluateur',
                'ETUDIANT'     => 'etudiant',
                'etudiant'     => 'etudiant',
                'ADMINISTRATEUR' => 'admin',
            ];
            $backendRole = $roleMap[$invitation->role] ?? 'evaluateur';

            // ── Handle groupe-type invitations ──────────────────────
            if ($invitation->type === 'groupe' && $invitation->groupe_id) {
                $groupeObj = groupe::with('devoir.classDevoirs.classe')->find($invitation->groupe_id);
                if (!$groupeObj) {
                    return response()->json(['success' => false, 'message' => 'Groupe introuvable'], 422);
                }

                // Resolve organisation through groupe → devoir → classDevoirs → classe
                $organisationId = null;
                if ($groupeObj->devoir && $groupeObj->devoir->classDevoirs) {
                    foreach ($groupeObj->devoir->classDevoirs as $cd) {
                        if ($cd->classe && $cd->classe->organisation_id) {
                            $organisationId = $cd->classe->organisation_id;
                            break;
                        }
                    }
                }
                // Fallback: resolve via the devoir's evaluateur profil
                if (!$organisationId && $groupeObj->devoir && $groupeObj->devoir->profil_id) {
                    $evalProfil = profil::find($groupeObj->devoir->profil_id);
                    if ($evalProfil) {
                        $organisationId = $evalProfil->organisation_id;
                    }
                }

                if (!$organisationId) {
                    return response()->json(['success' => false, 'message' => 'Organisation introuvable pour ce groupe'], 422);
                }

                DB::beginTransaction();

                $profilObj = profil::firstOrCreate(
                    ['user_id' => $user->id, 'organisation_id' => $organisationId, 'role' => $backendRole],
                    ['active' => true]
                );

                membreGroupe::firstOrCreate(
                    ['groupe_id' => $groupeObj->id, 'profil_id' => $profilObj->id],
                    ['active' => true, 'date_adhesion' => now()]
                );

                $invitation->update(['confirmer' => true, 'user_id' => $user->id]);

                DB::commit();

                return response()->json([
                    'success' => true,
                    'message' => 'Invitation acceptée — vous avez rejoint le groupe',
                    'data'    => ['profil' => $profilObj, 'organisation_id' => $organisationId],
                ], 200);
            }

            // ── Handle classe-type invitations (supplements) ─────────
            $supplements = $invitation->supplementInvitations;

            // Derive organisation from the first class
            $organisationId = $supplements->first()?->classe?->organisation_id;
            if (!$organisationId && $supplements->isNotEmpty()) {
                $organisationId = classe::find($supplements->first()->classe_id)?->organisation_id;
            }

            if (!$organisationId) {
                return response()->json(['success' => false, 'message' => 'Organisation introuvable pour cette invitation'], 422);
            }

            DB::beginTransaction();

            // Get or create profil (unique per user + org + role)
            $profilObj = profil::firstOrCreate(
                ['user_id' => $user->id, 'organisation_id' => $organisationId, 'role' => $backendRole],
                ['active' => true]
            );

            // Link to each class based on role
            foreach ($supplements as $supplement) {
                $classeId = $supplement->classe_id;

                if ($backendRole === 'gestionaire') {
                    // Gestionnaire becomes the attache of the class
                    classe::where('id', $classeId)->update(['profil_id' => $profilObj->id]);
                } elseif ($backendRole === 'evaluateur') {
                    evaluateur_classe::firstOrCreate(
                        ['classe_id' => $classeId, 'profil_id' => $profilObj->id],
                        ['active' => true]
                    );
                } else {
                    // etudiant
                    membreClasse::firstOrCreate(
                        ['classe_id' => $classeId, 'profil_id' => $profilObj->id],
                        ['active' => true]
                    );
                }
            }

            // Mark invitation as confirmed
            $invitation->update(['confirmer' => true, 'user_id' => $user->id]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Invitation acceptée avec succès',
                'data'    => ['profil' => $profilObj, 'organisation_id' => $organisationId],
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Invitation non trouvée'], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Erreur lors de l\'acceptation', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Decline an invitation
     * POST /api/invitations/{id}/decline
     */
    public function decline($id)
    {
        try {
            $user = Auth::guard('api')->user();
            $invitation = Invitation::findOrFail($id);

            if ($invitation->confirmer) {
                return response()->json(['success' => false, 'message' => 'Invitation déjà traitée'], 422);
            }

            $invitation->update([
                'confirmer' => true,
                'active'    => false,
                'user_id'   => $user?->id,
            ]);

            return response()->json(['success' => true, 'message' => 'Invitation refusée'], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Invitation non trouvée'], 404);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur lors du refus', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete an invitation
     * DELETE /api/invitations/{id}/delete
     */
    public function delete($id)
    {
        try {
            $invitation = Invitation::findOrFail($id);
            $invitation->delete();

            return response()->json([
                'success' => true,
                'message' => 'Invitation supprimée avec succès',
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Invitation non trouvée',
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
