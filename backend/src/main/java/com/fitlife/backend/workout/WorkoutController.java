
package com.fitlife.backend.workout;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fitlife.backend.user.User;
import com.fitlife.backend.user.UserRepository;

@RestController
@RequestMapping("/api/workouts")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class WorkoutController {

    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;

    public WorkoutController(
            WorkoutRepository workoutRepository,
            UserRepository userRepository) {
        this.workoutRepository = workoutRepository;
        this.userRepository = userRepository;
    }

    private User getLoggedInUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Get today's workouts
    @GetMapping
    public List<Workout> getWorkouts(Authentication authentication) {
        User user = getLoggedInUser(authentication);

        return workoutRepository.findByUserIdAndWorkoutDate(
                user.getId(), LocalDate.now());
    }

    // Get weekly workouts
    @GetMapping("/weekly")
    public List<Workout> getWeeklyWorkouts(Authentication authentication) {
        User user = getLoggedInUser(authentication);

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.with(DayOfWeek.MONDAY);
        LocalDate endDate = today.with(DayOfWeek.SUNDAY);

        return workoutRepository
                .findByUserIdAndWorkoutDateBetweenOrderByWorkoutDateAsc(
                        user.getId(), startDate, endDate);
    }

    // Monthly workout report
    @GetMapping("/monthly")
    public List<Workout> getMonthlyWorkouts(
            Authentication authentication,
            @RequestParam int year,
            @RequestParam int month) {

        User user = getLoggedInUser(authentication);

        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(
                startDate.lengthOfMonth());

        return workoutRepository
                .findByUserIdAndWorkoutDateBetweenOrderByWorkoutDateAsc(
                        user.getId(), startDate, endDate);
    }

    // All-time workout report
    @GetMapping("/history")
    public List<Workout> getWorkoutHistory(
            Authentication authentication) {

        User user = getLoggedInUser(authentication);

        return workoutRepository
                .findByUserIdOrderByWorkoutDateAsc(user.getId());
    }

    // Workouts for a selected date
    @GetMapping("/by-date")
    public List<Workout> getWorkoutsByDate(
            @RequestParam String date,
            Authentication authentication) {

        User user = getLoggedInUser(authentication);
        LocalDate selectedDate = LocalDate.parse(date);

        return workoutRepository.findByUserIdAndWorkoutDate(
                user.getId(), selectedDate);
    }

    // Add today's workout
    @PostMapping
    public Workout addWorkout(
            @RequestBody Workout workout,
            Authentication authentication) {

        User user = getLoggedInUser(authentication);

        workout.setUser(user);
        workout.setWorkoutDate(LocalDate.now());

        return workoutRepository.save(workout);
    }

    // Update workout completion
    @PutMapping("/{id}")
    public Workout updateWorkout(
            @PathVariable Long id,
            @RequestParam boolean completed,
            Authentication authentication) {

        User user = getLoggedInUser(authentication);

        Workout workout = workoutRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (workout.getUser() == null ||
                !workout.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized workout access");
        }

        workout.setCompleted(completed);

        return workoutRepository.save(workout);
    }
}
