
package com.fitlife.backend.profile;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fitlife.backend.user.User;
import com.fitlife.backend.user.UserRepository;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UserProfileController {

    private final UserProfileRepository repository;
    private final UserRepository userRepository;

    public UserProfileController(
            UserProfileRepository repository,
            UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public UserProfile getProfile(Authentication authentication) {
        return repository.findByUserEmail(authentication.getName())
                .orElseGet(() -> new UserProfile("Vegetarian"));
    }

    @PostMapping
    public UserProfile saveProfile(
            @RequestBody UserProfile profile,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (profile.getAge() <= 0 ||
                profile.getHeight() <= 0 ||
                profile.getCurrentWeight() <= 0 ||
                profile.getTargetWeight() <= 0) {
            throw new IllegalArgumentException("Please enter valid fitness details");
        }

        UserProfile savedProfile = repository
                .findByUserEmail(authentication.getName())
                .orElse(new UserProfile());

        savedProfile.setAge(profile.getAge());
        savedProfile.setHeight(profile.getHeight());
        savedProfile.setCurrentWeight(profile.getCurrentWeight());
        savedProfile.setTargetWeight(profile.getTargetWeight());
        savedProfile.setGoal(profile.getGoal());
        savedProfile.setExperience(profile.getExperience());
        savedProfile.setFoodPreference(profile.getFoodPreference());
        savedProfile.setUser(user);

        UserProfile result = repository.save(savedProfile);

        user.setProfileCompleted(true);
        userRepository.save(user);

        return result;
    }
}
