package mg4tech.premierPas.bourse;

import java.util.List;

import jakarta.transaction.Transactional;



import org.springframework.stereotype.Service;

@Service
public class BourseService {
    
     
    private final BourseRepository bourseRepository;


    public BourseService(BourseRepository bourseRepository) {
        
        this.bourseRepository = bourseRepository;
    }

    // @GetMapping("/bourses")
    public List<Bourse> getAllBourses() {
     
        return bourseRepository.findAll();
    }

   
    public Bourse getOneBourse(Long id) {
        return bourseRepository.findById(id).orElseThrow();

    }

    @Transactional
    public Bourse saveNewBourse(Bourse bourse) {
        return bourseRepository.save(bourse);
    }

    @Transactional
    public void deleteBourse(Long id) {
        bourseRepository.deleteById(id);
    }

    public List<Bourse> getBoursesByEtudiantId(Long etudiantId) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'getBoursesByEtudiantId'");
    }

}
