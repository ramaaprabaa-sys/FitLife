
package com.fitlife.backend.meal;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MealRepository extends JpaRepository<Meal, Long> {

    List<Meal> findByUserIdAndMealDate(Long userId, LocalDate mealDate);

    void deleteByUserIdAndMealDate(Long userId, LocalDate mealDate);
}
