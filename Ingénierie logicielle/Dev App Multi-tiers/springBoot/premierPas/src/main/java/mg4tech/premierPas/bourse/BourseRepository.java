package mg4tech.premierPas.bourse;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BourseRepository extends JpaRepository<Bourse, Long> {
}

