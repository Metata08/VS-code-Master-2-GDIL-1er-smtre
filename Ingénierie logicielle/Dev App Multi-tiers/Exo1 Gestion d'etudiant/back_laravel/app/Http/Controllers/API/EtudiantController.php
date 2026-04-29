<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Etudiant;

class EtudiantController extends Controller
{

    // Get /api/etudiants 
   /*  public function index()
    {
        $etudiants = Etudiant::all();
        return $etudiants;
    }
     */

    public function index(Request $request)
    {
        // On commence par une requête de base
        $query = Etudiant::query();

        if ($request->has('search')) {
            $searchTerm = $request->input('search');

            $query->where(function($q) use ($searchTerm) {
                $q->where('nom', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('prenom', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('code_etudiant', 'LIKE', "%{$searchTerm}%");
            });
        }

        return $query->get();
    }
    // Post /api/etudiants 

    public function store (Request $request) {
        
        $donneeValide= $request->validate([
            'prenom' => 'required|string',
            'nom'=>'required|string',
            'code_etudiant'=> 'required|string',
        ]);

        $etudiant = Etudiant::create($donneeValide);
        return response($etudiant, 201);
    }

           // GET /api/etudiants/{id} 
           public function show(Etudiant $etudiant) {
               return $etudiant;
           }



           // PUT /api/etudiants/{id} 

           public function update(Request $request, Etudiant $etudiant) {
            $donneeValide = $request->validate([
                'prenom' => 'required|string',
                'nom'=>'required|string',
                'code_etudiant'=> 'required|string'
            ]);

            $etudiant->update($donneeValide);

            return  response()->json($etudiant);

           }

        //    DELETE /api/etudiants/{id}
        public function destroy (Etudiant $etudiant) {
            $etudiant->delete();
            return response()->json(null,204);
        }


        
    }
    
    



