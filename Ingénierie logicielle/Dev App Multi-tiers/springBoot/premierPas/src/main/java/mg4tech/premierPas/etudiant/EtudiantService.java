package mg4tech.premierPas.etudiant;

import java.util.List;

import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;

@Service
public class EtudiantService {
 
    private final EtudiantRepository etudiantRepository;


    public EtudiantService(EtudiantRepository etudiantRepository) {
        
        this.etudiantRepository = etudiantRepository;
    }

    // @GetMapping("/etudiants")
    public List<Etudiant> getAllEtudiants() {
     
        return etudiantRepository.findAll();
    }

   
    public Etudiant getOneEtudiant(Long id) {
        return etudiantRepository.findById(id).orElseThrow();

    }

    @Transactional
    public Etudiant saveNewEtudiant(Etudiant etudiant) {
        return etudiantRepository.save(etudiant);
    }

    @Transactional
    public void deleteEtudiant(Long id) {
        etudiantRepository.deleteById(id);
    }

}
