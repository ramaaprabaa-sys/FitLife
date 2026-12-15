
package com.fitlife.backend.water;

import java.time.LocalDate;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fitlife.backend.user.User;
import com.fitlife.backend.user.UserRepository;

@RestController
@RequestMapping("/api/water")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class WaterController {

    private final WaterRepository waterRepository;
    private final UserRepository userRepository;

    public WaterController(
            WaterRepository waterRepository,
            UserRepository userRepository) {
        this.waterRepository = waterRepository;
        this.userRepository = userRepository;
    }

    // Get today's water intake
    @GetMapping
    public Water getWater(Authentication authentication) {

        User user = getLoggedInUser(authentication);
        LocalDate today = LocalDate.now();

        return waterRepository
                .findByUserIdAndRecordDate(user.getId(), today)
                .orElse(new Water(0, today));
    }

    // Get water intake for a selected date
    @GetMapping("/history")
    public Water getWaterHistory(
            @RequestParam String date,
            Authentication authentication) {

        User user = getLoggedInUser(authentication);
        LocalDate selectedDate = LocalDate.parse(date);

        return waterRepository
                .findByUserIdAndRecordDate(user.getId(), selectedDate)
                .orElse(new Water(0, selectedDate));
    }

    // Save today's water intake
    @PostMapping
    public Water saveWater(
            @RequestParam int glasses,
            Authentication authentication) {

        if (glasses < 0 || glasses > 8) {
            throw new IllegalArgumentException(
                    "Glasses must be between 0 and 8");
        }

        User user = getLoggedInUser(authentication);
        LocalDate today = LocalDate.now();

        Water water = waterRepository
                .findByUserIdAndRecordDate(user.getId(), today)
                .orElse(new Water(0, today));

        water.setGlasses(glasses);
        water.setUser(user);

        return waterRepository.save(water);
    }

    private User getLoggedInUser(Authentication authentication) {

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
