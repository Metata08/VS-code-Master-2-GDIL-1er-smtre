package com.mycompany.myapp.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class CandidateTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    public static Candidate getCandidateSample1() {
        return new Candidate().id(1L).cv("cv1");
    }

    public static Candidate getCandidateSample2() {
        return new Candidate().id(2L).cv("cv2");
    }

    public static Candidate getCandidateRandomSampleGenerator() {
        return new Candidate().id(longCount.incrementAndGet()).cv(UUID.randomUUID().toString());
    }
}
