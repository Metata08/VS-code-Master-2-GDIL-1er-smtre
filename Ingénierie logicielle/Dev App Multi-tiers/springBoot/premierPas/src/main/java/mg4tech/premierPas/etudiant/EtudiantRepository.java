package mg4tech.premierPas.etudiant;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EtudiantRepository extends JpaRepository<Etudiant,Long> {

    Optional<Etudiant> findByCode(String code);

    

}
