package com.mycompany.myapp.repository;

import com.mycompany.myapp.domain.Candidate;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

/**
 * Utility repository to load bag relationships based on https://vladmihalcea.com/hibernate-multiplebagfetchexception/
 */
public class CandidateRepositoryWithBagRelationshipsImpl implements CandidateRepositoryWithBagRelationships {

    private static final String ID_PARAMETER = "id";
    private static final String CandidateS_PARAMETER = "Candidates";

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Optional<Candidate> fetchBagRelationships(Optional<Candidate> candidate) {
        return candidate.map(this::fetchOffres);
    }

    @Override
    public Page<Candidate> fetchBagRelationships(Page<Candidate> Candidates) {
        return new PageImpl<>(fetchBagRelationships(Candidates.getContent()), Candidates.getPageable(), Candidates.getTotalElements());
    }

    @Override
    public List<Candidate> fetchBagRelationships(List<Candidate> Candidates) {
        return Optional.of(Candidates).map(this::fetchOffres).orElse(Collections.emptyList());
    }

    Candidate fetchOffres(Candidate result) {
        return entityManager
            .createQuery("select candidate from Candidate candidate left join fetch candidate.offres where candidate.id = :id", Candidate.class)
            .setParameter(ID_PARAMETER, result.getId())
            .getSingleResult();
    }

    List<Candidate> fetchOffres(List<Candidate> Candidates) {
        HashMap<Object, Integer> order = new HashMap<>();
        IntStream.range(0, Candidates.size()).forEach(index -> order.put(Candidates.get(index).getId(), index));
        List<Candidate> result = entityManager
            .createQuery(
                "select candidate from Candidate candidate left join fetch candidate.offres where candidate in :Candidates",
                Candidate.class
            )
            .setParameter(CandidateS_PARAMETER, Candidates)
            .getResultList();
        Collections.sort(result, (o1, o2) -> Integer.compare(order.get(o1.getId()), order.get(o2.getId())));
        return result;
    }
}
