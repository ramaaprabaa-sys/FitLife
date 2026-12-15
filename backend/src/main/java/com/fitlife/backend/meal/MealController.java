
package com.fitlife.backend.meal;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fitlife.backend.profile.UserProfile;
import com.fitlife.backend.profile.UserProfileRepository;
import com.fitlife.backend.user.User;
import com.fitlife.backend.user.UserRepository;

@RestController
@RequestMapping("/api/meals")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class MealController {

    private final MealRepository mealRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;

    public MealController(
            MealRepository mealRepository,
            UserRepository userRepository,
            UserProfileRepository profileRepository) {

        this.mealRepository = mealRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    // Get meals for a selected date
    @GetMapping("/history")
    public List<Meal> getMealHistory(
            Authentication authentication,
            @RequestParam String date) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDate selectedDate = LocalDate.parse(date);

        return mealRepository.findByUserIdAndMealDate(
                user.getId(), selectedDate);
    }

    // Get or generate today's meals
    @GetMapping
    @Transactional
    public List<Meal> getMeals(Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDate today = LocalDate.now();

        List<Meal> existingMeals =
                mealRepository.findByUserIdAndMealDate(user.getId(), today);

        if (!existingMeals.isEmpty()) {
            return existingMeals;
        }

        UserProfile profile = profileRepository
                .findByUserEmail(user.getEmail())
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        String goal = profile.getGoal();

        String[][] plans;

        switch (goal == null ? "" : goal) {

            case "Gain Weight":
                plans = new String[][] {
                    {
                        "Banana, oats, milk and peanut butter",
                        "Rice, dal, paneer curry and curd",
                        "Banana milkshake and handful of nuts",
                        "Chapati, egg curry and vegetables"
                    },
                    {
                        "Idli, sambar and boiled eggs",
                        "Rice, chicken curry and vegetables",
                        "Curd, banana and almonds",
                        "Paneer rice bowl with vegetables"
                    },
                    {
                        "Dosa, peanut chutney and milk",
                        "Rice, rajma curry and curd",
                        "Peanut butter sandwich",
                        "Chapati, fish curry and vegetables"
                    }
                };
                break;

            case "Lose Weight":
                plans = new String[][] {
                    {
                        "Vegetable oats and boiled eggs",
                        "Moderate rice portion, dal and vegetables",
                        "Apple and plain curd",
                        "Chapati, paneer and vegetable salad"
                    },
                    {
                        "Idli, sambar and a boiled egg",
                        "Grilled chicken, rice and vegetables",
                        "Buttermilk and roasted chana",
                        "Vegetable soup, chapati and dal"
                    },
                    {
                        "Ragi dosa and sambar",
                        "Rice, fish curry and vegetables",
                        "Guava and a handful of nuts",
                        "Moong dal chilla and curd"
                    }
                };
                break;

            default:
                plans = new String[][] {
                    {
                        "Oats, milk, banana and almonds",
                        "Rice, dal, paneer and vegetables",
                        "Greek yogurt or curd with fruit",
                        "Chapati, egg bhurji and vegetables"
                    },
                    {
                        "Dosa, sambar and boiled eggs",
                        "Rice, chicken curry and vegetables",
                        "Roasted chana and buttermilk",
                        "Paneer salad and chapati"
                    },
                    {
                        "Vegetable upma and curd",
                        "Rice, sambar, fish and vegetables",
                        "Milk and banana",
                        "Dal, chapati and paneer"
                    }
                };
                break;
        }

        int dayIndex = (today.getDayOfMonth() - 1) % 3;

        String[] foods = plans[dayIndex];

        String[] types = {
            "Breakfast", "Lunch", "Snack", "Dinner"
        };

        int[] calories = {400, 550, 200, 450};
        int[] protein = {18, 25, 10, 24};

        for (int i = 0; i < foods.length; i++) {

            Meal meal = new Meal(
                    foods[i],
                    types[i],
                    calories[i],
                    protein[i],
                    today
            );

            meal.setUser(user);

            mealRepository.save(meal);
        }

        return mealRepository.findByUserIdAndMealDate(
                user.getId(), today);
    }
}
