package com.mycompany.myapp.web.rest;

import com.mycompany.myapp.domain.Candidate;
import com.mycompany.myapp.repository.CandidateRepository;
import com.mycompany.myapp.web.rest.errors.BadRequestAlertException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.StreamSupport;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link com.mycompany.myapp.domain.Candidate}.
 */
@RestController
@RequestMapping("/api/Candidates")
@Transactional
public class CandidateResource {

    private static final Logger LOG = LoggerFactory.getLogger(CandidateResource.class);

    private static final String ENTITY_NAME = "Candidate";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final CandidateRepository CandidateRepository;

    public CandidateResource(CandidateRepository CandidateRepository) {
        this.CandidateRepository = CandidateRepository;
    }

    /**
     * {@code POST  /Candidates} : Create a new Candidate.
     *
     * @param Candidate the Candidate to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new Candidate, or with status {@code 400 (Bad Request)} if the Candidate has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("")
    public ResponseEntity<Candidate> createCandidate(@RequestBody Candidate Candidate) throws URISyntaxException {
        LOG.debug("REST request to save Candidate : {}", Candidate);
        if (Candidate.getId() != null) {
            throw new BadRequestAlertException("A new Candidate cannot already have an ID", ENTITY_NAME, "idexists");
        }
        Candidate = CandidateRepository.save(Candidate);
        return ResponseEntity.created(new URI("/api/Candidates/" + Candidate.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, true, ENTITY_NAME, Candidate.getId().toString()))
            .body(Candidate);
    }

    /**
     * {@code PUT  /Candidates/:id} : Updates an existing Candidate.
     *
     * @param id the id of the Candidate to save.
     * @param Candidate the Candidate to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated Candidate,
     * or with status {@code 400 (Bad Request)} if the Candidate is not valid,
     * or with status {@code 500 (Internal Server Error)} if the Candidate couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Candidate> updateCandidate(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Candidate Candidate
    ) throws URISyntaxException {
        LOG.debug("REST request to update Candidate : {}, {}", id, Candidate);
        if (Candidate.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, Candidate.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!CandidateRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Candidate = CandidateRepository.save(Candidate);
        return ResponseEntity.ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, Candidate.getId().toString()))
            .body(Candidate);
    }

    /**
     * {@code PATCH  /Candidates/:id} : Partial updates given fields of an existing Candidate, field will ignore if it is null
     *
     * @param id the id of the Candidate to save.
     * @param Candidate the Candidate to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated Candidate,
     * or with status {@code 400 (Bad Request)} if the Candidate is not valid,
     * or with status {@code 404 (Not Found)} if the Candidate is not found,
     * or with status {@code 500 (Internal Server Error)} if the Candidate couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Candidate> partialUpdateCandidate(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Candidate Candidate
    ) throws URISyntaxException {
        LOG.debug("REST request to partial update Candidate partially : {}, {}", id, Candidate);
        if (Candidate.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, Candidate.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!CandidateRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Candidate> result = CandidateRepository
            .findById(Candidate.getId())
            .map(existingCandidate -> {
                if (Candidate.getCv() != null) {
                    existingCandidate.setCv(Candidate.getCv());
                }

                return existingCandidate;
            })
            .map(CandidateRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, true, ENTITY_NAME, Candidate.getId().toString())
        );
    }

    /**
     * {@code GET  /Candidates} : get all the Candidates.
     *
     * @param filter the filter of the request.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of Candidates in body.
     */
    @GetMapping("")
    public List<Candidate> getAllCandidates(@RequestParam(name = "filter", required = false) String filter) {
        if ("user-is-null".equals(filter)) {
            LOG.debug("REST request to get all Candidates where user is null");
            return StreamSupport.stream(CandidateRepository.findAll().spliterator(), false)
                .filter(Candidate -> Candidate.getUser() == null)
                .toList();
        }
        LOG.debug("REST request to get all Candidates");
        return CandidateRepository.findAll();
    }

    /**
     * {@code GET  /Candidates/:id} : get the "id" Candidate.
     *
     * @param id the id of the Candidate to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the Candidate, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Candidate> getCandidate(@PathVariable("id") Long id) {
        LOG.debug("REST request to get Candidate : {}", id);
        Optional<Candidate> Candidate = CandidateRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(Candidate);
    }

    /**
     * {@code DELETE  /Candidates/:id} : delete the "id" Candidate.
     *
     * @param id the id of the Candidate to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCandidate(@PathVariable("id") Long id) {
        LOG.debug("REST request to delete Candidate : {}", id);
        CandidateRepository.deleteById(id);
        return ResponseEntity.noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, true, ENTITY_NAME, id.toString()))
            .build();
    }
}
