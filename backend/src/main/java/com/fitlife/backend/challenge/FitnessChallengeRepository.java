
package com.fitlife.backend.challenge;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FitnessChallengeRepository
        extends JpaRepository<FitnessChallenge, Long> {

    Optional<FitnessChallenge> findByUserIdAndStatus(
            Long userId, String status);
}
