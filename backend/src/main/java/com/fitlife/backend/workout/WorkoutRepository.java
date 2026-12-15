
package com.fitlife.backend.workout;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {

    // Today's workouts
    List<Workout> findByUserIdAndWorkoutDate(
            Long userId,
            LocalDate workoutDate
    );

    // Weekly and monthly workouts
    List<Workout> findByUserIdAndWorkoutDateBetweenOrderByWorkoutDateAsc(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // All workout history for the logged-in user
    List<Workout> findByUserIdOrderByWorkoutDateAsc(Long userId);
}
