
package com.fitlife.backend.measurement;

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
@RequestMapping("/api/measurements")
@CrossOrigin(origins = "http://localhost:5173")
public class BodyMeasurementController {

    private final BodyMeasurementRepository repository;
    private final UserRepository userRepository;

    public BodyMeasurementController(
            BodyMeasurementRepository repository,
            UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<BodyMeasurement> getMeasurements(
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return repository.findByUserIdOrderByRecordDateAsc(user.getId());
    }

    @PostMapping
    public BodyMeasurement saveMeasurement(
            @RequestBody BodyMeasurement measurement,
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (measurement.getRecordDate() == null) {
            measurement.setRecordDate(LocalDate.now());
        }

        measurement.setUser(user);

        return repository.save(measurement);
    }
}
