
package com.fitlife.backend.challenge;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fitlife.backend.user.User;
import com.fitlife.backend.user.UserRepository;

@RestController
@RequestMapping("/api/challenge")
@CrossOrigin(origins = "http://localhost:5173")
public class FitnessChallengeController {

    private final FitnessChallengeRepository challengeRepository;
    private final ChallengeDayRepository dayRepository;
    private final UserRepository userRepository;

    public FitnessChallengeController(
            FitnessChallengeRepository challengeRepository,
            ChallengeDayRepository dayRepository,
            UserRepository userRepository) {

        this.challengeRepository = challengeRepository;
        this.dayRepository = dayRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/join")
    public FitnessChallenge joinChallenge(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        var existing = challengeRepository.findByUserIdAndStatus(
                user.getId(), "ACTIVE");

        if (existing.isPresent()) {
            return existing.get();
        }

        LocalDate startDate = LocalDate.now();

        FitnessChallenge challenge = new FitnessChallenge();
        challenge.setUser(user);
        challenge.setStartDate(startDate);
        challenge.setStatus("ACTIVE");

        challenge = challengeRepository.save(challenge);

        String[] tasks = {
            "Complete today's FitLife workout",
            "Go for a 20-minute walk",
            "Complete your planned workout",
            "Do 15 minutes of stretching",
            "Take an active recovery walk",
            "Complete your strength workout",
            "Do 15 minutes of mobility exercises"
        };

        for (int i = 1; i <= 100; i++) {

            ChallengeDay day = new ChallengeDay();

            day.setDayNumber(i);
            day.setTaskName(tasks[(i - 1) % tasks.length]);
            day.setCompleted(false);
            day.setRecordDate(startDate.plusDays(i - 1));
            day.setChallenge(challenge);

            dayRepository.save(day);
        }

        return challenge;
    }

    @GetMapping
    public List<ChallengeDay> getChallenge(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        FitnessChallenge challenge = challengeRepository
                .findByUserIdAndStatus(user.getId(), "ACTIVE")
                .orElseThrow(() -> new RuntimeException("No active challenge"));

        return dayRepository.findByChallengeIdOrderByDayNumberAsc(
                challenge.getId());
    }

    @PutMapping("/complete/{dayId}")
    public ChallengeDay completeDay(
            @PathVariable Long dayId,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        FitnessChallenge challenge = challengeRepository
                .findByUserIdAndStatus(user.getId(), "ACTIVE")
                .orElseThrow(() -> new RuntimeException("No active challenge"));

        ChallengeDay day = dayRepository
                .findByIdAndChallengeId(dayId, challenge.getId())
                .orElseThrow(() -> new RuntimeException("Challenge day not found"));

        if (!day.getRecordDate().equals(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Only today's challenge can be completed");
        }

        day.setCompleted(true);

        return dayRepository.save(day);
    }
}
