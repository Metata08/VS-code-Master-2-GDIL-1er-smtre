package com.mycompany.myapp.domain;

import static com.mycompany.myapp.domain.UsersTestSamples.*;
import static com.mycompany.myapp.domain.CandidateTestSamples.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.mycompany.myapp.web.rest.TestUtil;
import org.junit.jupiter.api.Test;

class CandidateTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Candidate.class);
        Candidate candidate1 = getCandidateSample1();
        Candidate candidate2 = new Candidate();
        assertThat(candidate1).isNotEqualTo(candidate2);

        candidate2.setId(candidate1.getId());
        assertThat(candidate1).isEqualTo(candidate2);

        candidate2 = getCandidateSample2();
        assertThat(candidate1).isNotEqualTo(candidate2);
    }

    @Test
    void userTest() {
        Candidate candidate = getCandidateRandomSampleGenerator();
        Users usersBack = getUsersRandomSampleGenerator();

        candidate.setUser(usersBack);
        assertThat(candidate.getUser()).isEqualTo(usersBack);
        assertThat(usersBack.getCandidate()).isEqualTo(candidate);

        candidate.user(null);
        assertThat(candidate.getUser()).isNull();
        assertThat(usersBack.getCandidate()).isNull();
    }
}
