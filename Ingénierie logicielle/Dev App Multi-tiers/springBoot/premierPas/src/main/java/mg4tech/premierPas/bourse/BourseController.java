package mg4tech.premierPas.bourse;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/bourses")
public class BourseController {
    private final BourseService bourseService;

    public BourseController(BourseService bourseService) {
        this.bourseService = bourseService;
    }   
     
    @GetMapping("")
    public List<Bourse> getAllBourses() {
        return bourseService.getAllBourses();
    }
    
    @GetMapping("/etudiant")
    public List<Bourse> getBoursesByEtudiantId(@RequestParam Long etudiantId) {
        return bourseService.getBoursesByEtudiantId(etudiantId);
    }
}
