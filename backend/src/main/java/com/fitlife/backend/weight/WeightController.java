
package com.fitlife.backend.weight;

import java.time.LocalDate;
import java.util.List;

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
@RequestMapping("/api/weight")
@CrossOrigin(origins = "http://localhost:5173")
public class WeightController {

    private final WeightRepository weightRepository;
    private final UserRepository userRepository;

    public WeightController(
            WeightRepository weightRepository,
            UserRepository userRepository) {
        this.weightRepository = weightRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Weight> getAllWeights(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return weightRepository.findByUserIdOrderByRecordDateAsc(user.getId());
    }

    @PostMapping
    public Weight saveWeight(
            @RequestBody Weight weight,
            Authentication authentication) {

        if (weight.getWeight() <= 0) {
            throw new IllegalArgumentException("Weight must be greater than zero");
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (weight.getRecordDate() == null) {
            weight.setRecordDate(LocalDate.now());
        }

        weight.setUser(user);

        return weightRepository.save(weight);
    }
}
