
package mg4tech.premierPas.etudiant;

import org.springframework.web.bind.annotation.RestController;


import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

@RestController //pour dire que la classe c'est un controller

public class EtudiantController {
    
//  private final EtudiantRepository etudiantRepository;
private final EtudiantService etudiantService;

    EtudiantController(EtudiantService etudiantService) {
            this.etudiantService = etudiantService;
    }


    // @Transactional
    @GetMapping("/etudiants")
   List<Etudiant> getAllEtudiants() {
        
        return etudiantService.getAllEtudiants();
   }

   @GetMapping("/etudiants/{id}")
   public Etudiant getOneEtudiant(@PathVariable Long id) {
       return etudiantService.getOneEtudiant(id);
   }
   
 //enregistrer un etudiant 

@PostMapping("/etudiant")
public Etudiant  saveEtudiant(@RequestBody Etudiant etudiant) {
    
        return etudiantService.saveNewEtudiant(etudiant);
}


@DeleteMapping("/etudiant/{id}")
public void deleteEtudiant(@PathVariable Long id) {
    etudiantService.deleteEtudiant(id);
}
   
}
