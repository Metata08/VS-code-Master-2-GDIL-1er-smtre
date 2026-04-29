package com.mycompany.myapp.web.rest;

import static com.mycompany.myapp.web.rest.TestUtil.*;
import static org.assertj.core.api.Assertions.*;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mycompany.myapp.IntegrationTest;
import com.mycompany.myapp.domain.Candidatee;
import com.mycompany.myapp.repository.CandidateeRepository;

import jakarta.persistence.EntityManager;

/**
 * Integration tests for the {@link CandidateeResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class CandidateeResourceIT {

    private static final String DEFAULT_CV = "AAAAAAAAAA";
    private static final String UPDATED_CV = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/Candidates";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong longCount = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private ObjectMapper om;

    @Autowired
    private CandidateeRepository CandidateRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restCandidateeMockMvc;

    private Candidatee Candidate;

    private Candidatee inserteCandidate;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Candidatee createEntity() {
        return new Candidatee().cv(DEFAULT_CV);
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static Candidatee createUpdatedEntity() {
        return new Candidatee().cv(UPDATED_CV);
    }

    @BeforeEach
    void initTest() {
        Candidate = createEntity();
    }

    @AfterEach
    void cleanup() {
        if (insertedCandidatee != null) {
            CandidateRepository.delete(inserteCandidate);
            insertedCandidatee = null;
        }
    }

    @Test
    @Transactional
    void createCandidatee() throws Exception {
        long databaseSizeBeforeCreate = getRepositoryCount();
        // Create the Candidatee
        var returnedCandidatee = om.readValue(
            restCandidateeMockMvc
                .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(Candidate)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString(),
            Candidatee.class
        );

        // Validate the Candidatee in the database
        assertIncrementedRepositoryCount(databaseSizeBeforeCreate);
        assertCandidateeUpdatableFieldsEquals(returneCandidate, getPersistCandidateate(returCandidatedate));

        insertedCandidatee = returneCandidate;
    }

    @Test
    @Transactional
    void createCandidateeWithExistingId() throws Exception {
        // Create the Candidatee with an existing ID
        Candidate.setId(1L);

        long databaseSizeBeforeCreate = getRepositoryCount();

        // An entity with an existing ID cannot be created, so this API call must fail
        restCandidateeMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(Candidate)))
            .andExpect(status().isBadRequest());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void getAllCandidatees() throws Exception {
        // Initialize the database
        insertedCandidatee = CandidateRepository.saveAndFlush(Candidate);

        // Get all the CandidateList
        restCandidateeMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(Candidate.getId().intValue())))
            .andExpect(jsonPath("$.[*].cv").value(hasItem(DEFAULT_CV)));
    }

    @Test
    @Transactional
    void getCandidatee() throws Exception {
        // Initialize the database
        insertedCandidatee = CandidateRepository.saveAndFlush(Candidate);

        // Get the Candidate
        restCandidateeMockMvc
            .perform(get(ENTITY_API_URL_ID, Candidate.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(Candidate.getId().intValue()))
            .andExpect(jsonPath("$.cv").value(DEFAULT_CV));
    }

    @Test
    @Transactional
    void getNonExistingCandidatee() throws Exception {
        // Get the Candidate
        restCandidateeMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingCandidatee() throws Exception {
        // Initialize the database
        insertedCandidatee = CandidateRepository.saveAndFlush(Candidate);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the Candidate
        Candidatee updateCandidate = CandidateRepository.findById(Candidate.getId()).orElseThrow();
        // Disconnect from session so that the updates on updatedCandidatee are not directly saved in db
        em.detach(updatedCandidatee);
        updatedCandidatee.cv(UPDATED_CV);

        restCandidateeMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedCandidatee.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(updatedCandidatee))
            )
            .andExpect(status().isOk());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertPersistedCandidateeToMatchAllProperties(updateCandidate);
    }

    @Test
    @Transactional
    void putNonExistingCandidatee() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        Candidate.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restCandidateeMockMvc
            .perform(
                put(ENTITY_API_URL_ID, Candidate.getId()).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(Candidate))
            )
            .andExpect(status().isBadRequest());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchCandidatee() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        Candidate.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCandidateeMockMvc
            .perform(
                put(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(om.writeValueAsBytes(Candidate))
            )
            .andExpect(status().isBadRequest());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamCandidatee() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        Candidate.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCandidateeMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(Candidate)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateCandidateeWithPatch() throws Exception {
        // Initialize the database
        insertedCandidatee = CandidateRepository.saveAndFlush(Candidate);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the Candidate using partial update
        Candidatee partialUpdateCandidate = neCandidateate();
        partialUpdatedCandidatee.setId(Candidate.getId());

        restCandidateeMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedCandidatee.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedCandidatee))
            )
            .andExpect(status().isOk());

        // Validate the Candidatee in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertCandidateeUpdatableFieldsEquals(createUpdateProxyForBean(partialUpdateCandidate, Candidate), getPersisCandidatedate(Candidate));
    }

    @Test
    @Transactional
    void fullUpdateCandidateeWithPatch() throws Exception {
        // Initialize the database
        insertedCandidatee = CandidateRepository.saveAndFlush(Candidate);

        long databaseSizeBeforeUpdate = getRepositoryCount();

        // Update the Candidate using partial update
        Candidatee partialUpdateCandidate = neCandidateate();
        partialUpdatedCandidatee.setId(Candidate.getId());

        partialUpdatedCandidatee.cv(UPDATED_CV);

        restCandidateeMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedCandidatee.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(partialUpdatedCandidatee))
            )
            .andExpect(status().isOk());

        // Validate the Candidatee in the database

        assertSameRepositoryCount(databaseSizeBeforeUpdate);
        assertCandidateeUpdatableFieldsEquals(partialUpdateCandidate, getPersistCandidateate(partialUpdaCandidatedate));
    }

    @Test
    @Transactional
    void patchNonExistingCandidatee() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        Candidate.setId(longCount.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restCandidateeMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, Candidate.getId())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(Candidate))
            )
            .andExpect(status().isBadRequest());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchCandidatee() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        Candidate.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCandidateeMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, longCount.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(om.writeValueAsBytes(Candidate))
            )
            .andExpect(status().isBadRequest());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamCandidatee() throws Exception {
        long databaseSizeBeforeUpdate = getRepositoryCount();
        Candidate.setId(longCount.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restCandidateeMockMvc
            .perform(patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(om.writeValueAsBytes(Candidate)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the Candidatee in the database
        assertSameRepositoryCount(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteCandidatee() throws Exception {
        // Initialize the database
        insertedCandidatee = CandidateRepository.saveAndFlush(Candidate);

        long databaseSizeBeforeDelete = getRepositoryCount();

        // Delete the Candidate
        restCandidateeMockMvc
            .perform(delete(ENTITY_API_URL_ID, Candidate.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        assertDecrementedRepositoryCount(databaseSizeBeforeDelete);
    }

    protected long getRepositoryCount() {
        return CandidateRepository.count();
    }

    protected void assertIncrementedRepositoryCount(long countBefore) {
        assertThat(countBefore + 1).isEqualTo(getRepositoryCount());
    }

    protected void assertDecrementedRepositoryCount(long countBefore) {
        assertThat(countBefore - 1).isEqualTo(getRepositoryCount());
    }

    protected void assertSameRepositoryCount(long countBefore) {
        assertThat(countBefore).isEqualTo(getRepositoryCount());
    }

    protected Candidatee getPersisteCandidatetCandidateate Candidate) {
        return CandidateRepository.findById(Candidate.getId()).orElseThrow();
    }

    protected void assertPersistedCandidateeToMatchAllPropertiesCandidate expectCandidateate) {
        assertCandidateeAllPropertiesEquals(expecteCandidate, getPersistCandidateate(expecCandidatedate));
    }

    protected void assertPersistedCandidateeToMatchUpdatablePropertiesCandidate expectCandidateate) {
        assertCandidateeAllUpdatablePropertiesEquals(expecteCandidate, getPersistCandidateate(expecCandidatedate));
    }
}
