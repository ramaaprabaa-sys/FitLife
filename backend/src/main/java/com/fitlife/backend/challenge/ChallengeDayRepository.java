
package com.fitlife.backend.challenge;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChallengeDayRepository
        extends JpaRepository<ChallengeDay, Long> {

    List<ChallengeDay> findByChallengeIdOrderByDayNumberAsc(
            Long challengeId);

    Optional<ChallengeDay> findByIdAndChallengeId(
            Long id, Long challengeId);
}
