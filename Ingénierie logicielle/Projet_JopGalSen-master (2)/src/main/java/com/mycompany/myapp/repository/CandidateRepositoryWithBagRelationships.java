package com.mycompany.myapp.repository;

import com.mycompany.myapp.domain.Candidate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;

public interface CandidateRepositoryWithBagRelationships {
    Optional<Candidate> fetchBagRelationships(Optional<Candidate> Candidate);

    List<Candidate> fetchBagRelationships(List<Candidate> Candidates);

    Page<Candidate> fetchBagRelationships(Page<Candidate> Candidates);
}
