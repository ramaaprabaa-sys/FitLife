
import React, { useEffect, useState } from "react";

interface Meal {
    id: number;
    mealName: string;
    mealType: string;
    calories: number;
    protein: number;
    mealDate: string;
}

interface MealTrackerProps {
    goal: string;
    onCaloriesChange: (calories: number) => void;
}

const mealImages: Record<string, string> = {
    Breakfast:
        "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600",
    Lunch:
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=600",
    Snacks:
        "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600",
    Dinner:
        "https://images.unsplash.com/photo-1547592180-85f173990554?w=600",
};

const foodImages = [
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600",
    "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600",
    "https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=600",
    "https://images.unsplash.com/photo-1547592180-85f173990554?w=600",
];

function MealTracker({ goal, onCaloriesChange }: MealTrackerProps) {
    const [meals, setMeals] = useState<Meal[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMeals = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    "http://localhost:8080/api/meals",
                    { credentials: "include" }
                );

                if (!response.ok) {
                    throw new Error("Unable to load meals");
                }

                const data = await response.json();
                setMeals(Array.isArray(data) ? data : []);
            } catch {
                setError("Unable to load today's meals. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchMeals();
    }, [goal]);

    const totalCalories = meals.reduce(
        (total, meal) => total + meal.calories,
        0
    );

    const totalProtein = meals.reduce(
        (total, meal) => total + meal.protein,
        0
    );

    useEffect(() => {
        onCaloriesChange(totalCalories);
    }, [totalCalories, onCaloriesChange]);

    return (
        <div className="w-full rounded-2xl border border-[#34353d] bg-[#202127] p-5 text-white shadow-xl">

            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-white">
                    🍎 Daily Meals
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                    Your {goal.toLowerCase()} nutrition suggestions
                </p>
            </div>

            {/* Nutrition Summary */}
            <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-orange-500/20 bg-[#302820] p-4">
                    <p className="text-sm text-orange-300">
                        🔥 Plan Calories
                    </p>
                    <p className="mt-2 text-2xl font-bold text-white">
                        {totalCalories} kcal
                    </p>
                </div>

                <div className="rounded-xl border border-green-500/20 bg-[#202e29] p-4">
                    <p className="text-sm text-green-300">
                        💪 Plan Protein
                    </p>
                    <p className="mt-2 text-2xl font-bold text-white">
                        {totalProtein} g
                    </p>
                </div>
            </div>

            {loading ? (
                <p className="py-8 text-center text-gray-400">
                    Loading today's meals...
                </p>
            ) : error ? (
                <p className="py-8 text-center text-red-400">
                    {error}
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                    {/* Meal List */}
                    <div>
                        <h3 className="mb-4 text-lg font-semibold">
                            Today's Meal Plan
                        </h3>

                        <div className="space-y-3">
                            {meals.map((meal) => (
                                <div
                                    key={meal.id}
                                    className="flex items-center gap-3 rounded-xl border border-[#393a43] bg-[#292a32] p-3"
                                >


                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-red-400">
                                            {meal.mealType}
                                        </p>

                                        <p className="mt-1 font-semibold text-white">
                                            {meal.mealName}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            {meal.calories} kcal • {meal.protein} g protein
                                        </p>
                                    </div>
                                </div>
                            ))}

                            {meals.length === 0 && (
                                <p className="text-gray-400">
                                    No meals available today.
                                </p>
                            )}
                        </div>

                        {/* Daily Nutrition Goals */}
                        <div className="mt-5 rounded-xl border border-red-900/40 bg-gradient-to-br from-[#292026] to-[#191a1f] p-4">
                            <h3 className="text-lg font-bold text-red-400">
                                🥗 Daily Nutrition Goals
                            </h3>

                            <p className="mt-2 text-sm text-gray-300">
                                Small healthy habits make a big difference!
                            </p>

                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="rounded-lg bg-[#343039] p-3">
                                    <p className="text-2xl">🥚</p>
                                    <p className="mt-1 text-sm font-semibold">
                                        Protein
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Include protein-rich foods.
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#343039] p-3">
                                    <p className="text-2xl">🥦</p>
                                    <p className="mt-1 text-sm font-semibold">
                                        Vegetables
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Add colorful vegetables.
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#343039] p-3">
                                    <p className="text-2xl">🍎</p>
                                    <p className="mt-1 text-sm font-semibold">
                                        Fruits
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Enjoy seasonal fruits.
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#343039] p-3">
                                    <p className="text-2xl">💧</p>
                                    <p className="mt-1 text-sm font-semibold">
                                        Hydration
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        Drink water regularly.
                                    </p>
                                </div>
                            </div>

                            <p className="mt-4 text-xs leading-5 text-gray-400">
                                💡 Tip: Eggs are one protein option.
                                Paneer, dal, tofu, beans, fish and chicken
                                are other choices.
                            </p>
                        </div>
                    </div>

                    {/* Food Inspiration Gallery */}
                    <div>
                        <h3 className="mb-4 text-lg font-semibold">
                            ✨ Healthy Food Inspiration
                        </h3>

                        <div className="grid grid-cols-2 gap-3">
                            {foodImages.map((image, index) => (
                                <img
                                    key={index}
                                    src={image}
                                    alt="Healthy food inspiration"
                                    className="h-40 w-full rounded-xl border border-[#454650] object-cover shadow-lg transition-transform duration-300 hover:scale-105"
                                />
                            ))}
                        </div>

                        <div className="mt-4 rounded-xl border border-[#393a43] bg-[#292a32] p-4">
                            <p className="text-lg font-semibold text-red-400">
                                🌟 Eat Well. Feel Strong.
                            </p>
                            <p className="mt-2 text-sm leading-6 text-gray-400">
                                Nourish your body with balanced meals,
                                fresh foods and enough water. Consistency
                                is the key to a healthier lifestyle!
                            </p>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}

export default MealTracker;
