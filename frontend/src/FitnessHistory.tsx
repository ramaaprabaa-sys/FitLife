
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Droplets,
    Utensils,
    Dumbbell,
    Weight,
    Ruler,
    RefreshCw,
    CheckCircle2,
    Clock,
} from "lucide-react";

const API = "http://localhost:8080";

type Meal = {
    id: number;
    mealName: string;
    mealType: string;
    calories: number;
    protein: number;
    mealDate: string;
};

type Water = {
    glasses: number;
    recordDate: string;
};

type Workout = {
    id: number;
    workoutName: string;
    completed: boolean;
    duration: number;
    workoutDate: string;
};

type WeightRecord = {
    id: number;
    weight: number;
    recordDate: string;
};

type Measurement = {
    id: number;
    waist: number | null;
    hips: number | null;
    chest: number | null;
    arms: number | null;
    thighs: number | null;
    recordDate: string;
};

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function FitnessHistory() {
    const [selectedDate, setSelectedDate] = useState(getToday());

    const [meals, setMeals] = useState<Meal[]>([]);
    const [water, setWater] = useState<Water | null>(null);
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [weights, setWeights] = useState<WeightRecord[]>([]);
    const [measurements, setMeasurements] = useState<Measurement[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadHistory = async () => {
        setLoading(true);
        setError("");

        try {
            const requests = await Promise.all([
                fetch(`${API}/api/meals/history?date=${selectedDate}`, {
                    credentials: "include",
                }),
                fetch(`${API}/api/water/history?date=${selectedDate}`, {
                    credentials: "include",
                }),
                fetch(`${API}/api/workouts/by-date?date=${selectedDate}`, {
                    credentials: "include",
                }),
                fetch(`${API}/api/weight`, {
                    credentials: "include",
                }),
                fetch(`${API}/api/measurements`, {
                    credentials: "include",
                }),
            ]);

            if (requests.some((response) => !response.ok)) {
                throw new Error(
                    "Unable to load history. Please check your backend and login."
                );
            }

            const [
                mealData,
                waterData,
                workoutData,
                weightData,
                measurementData,
            ] = await Promise.all(
                requests.map((response) => response.json())
            );

            setMeals(mealData);
            setWater(waterData);
            setWorkouts(workoutData);

            setWeights(
                (weightData as WeightRecord[]).filter(
                    (item) => item.recordDate === selectedDate
                )
            );

            setMeasurements(
                (measurementData as Measurement[]).filter(
                    (item) => item.recordDate === selectedDate
                )
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load fitness history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, [selectedDate]);

    const totalCalories = meals.reduce(
        (total, meal) => total + (meal.calories || 0),
        0
    );

    const totalProtein = meals.reduce(
        (total, meal) => total + (meal.protein || 0),
        0
    );

    const completedWorkouts = workouts.filter(
        (workout) => workout.completed
    );

    const totalWorkoutMinutes = completedWorkouts.reduce(
        (total, workout) => total + (workout.duration || 0),
        0
    );

    const latestWeight =
        weights.length > 0 ? weights[weights.length - 1] : null;

    const latestMeasurement =
        measurements.length > 0
            ? measurements[measurements.length - 1]
            : null;

    const summaryCards = [
        {
            label: "Calories",
            value: totalCalories,
            unit: "kcal suggested",
            icon: Utensils,
            color: "text-orange-400",
        },
        {
            label: "Water Intake",
            value: `${water?.glasses ?? 0}/8`,
            unit: "glasses",
            icon: Droplets,
            color: "text-blue-400",
        },
        {
            label: "Completed Workouts",
            value: completedWorkouts.length,
            unit: `${totalWorkoutMinutes} minutes`,
            icon: Dumbbell,
            color: "text-red-400",
        },
        {
            label: "Protein",
            value: `${totalProtein} g`,
            unit: "suggested total",
            icon: Weight,
            color: "text-green-400",
        },
    ];

    const waterProgress = Math.min(
        ((water?.glasses ?? 0) / 8) * 100,
        100
    );

    return (
        <div className="space-y-6 text-white">

            {/* Page Header */}
            <section className="rounded-3xl border border-gray-800 bg-[#111111] p-6 shadow-xl md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                            Your Progress Journal
                        </p>

                        <h2 className="mt-2 text-2xl font-black md:text-3xl">
                            Fitness <span className="text-red-500">History</span>
                        </h2>

                        <p className="mt-2 text-sm text-gray-400">
                            Review your daily activities and track your progress.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#191919] p-3">
                        <CalendarDays className="text-red-500" size={21} />

                        <input
                            type="date"
                            value={selectedDate}
                            max={getToday()}
                            onChange={(event) =>
                                setSelectedDate(event.target.value)
                            }
                            className="min-w-0 bg-transparent text-sm font-semibold text-white outline-none"
                        />
                    </div>
                </div>
            </section>

            {/* Error Message */}
            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}

                    <button
                        onClick={loadHistory}
                        className="ml-3 font-bold underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="rounded-3xl border border-gray-800 bg-[#111111] p-12 text-center">
                    <RefreshCw
                        className="mx-auto mb-4 animate-spin text-red-500"
                        size={32}
                    />
                    <p className="font-semibold text-gray-400">
                        Loading your fitness history...
                    </p>
                </div>
            ) : !error ? (
                <>
                    {/* Summary Cards */}
                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {summaryCards.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-gray-800 bg-[#111111] p-5 transition hover:border-red-500/40"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-gray-400">
                                            {item.label}
                                        </p>
                                        <Icon className={item.color} size={22} />
                                    </div>

                                    <h3 className={`mt-4 text-3xl font-black ${item.color}`}>
                                        {item.value}
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {item.unit}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    {/* Meals */}
                    <section className="rounded-3xl border border-gray-800 bg-[#111111] p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-orange-500/10 p-3 text-orange-400">
                                <Utensils size={22} />
                            </div>

                            <div>
                                <h3 className="text-lg font-bold">
                                    Meals & Nutrition
                                </h3>
                                <p className="text-sm text-gray-400">
                                    Meals for the selected date
                                </p>
                            </div>
                        </div>

                        {meals.length > 0 ? (
                            <div className="space-y-3">
                                {meals.map((meal) => (
                                    <div
                                        key={meal.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-[#191919] p-4"
                                    >
                                        <div>
                                            <p className="font-semibold">
                                                {meal.mealName}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {meal.mealType}
                                            </p>
                                        </div>

                                        <div className="text-right text-sm">
                                            <p className="font-bold text-orange-400">
                                                {meal.calories} kcal
                                            </p>
                                            <p className="mt-1 text-gray-400">
                                                {meal.protein} g protein
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No meals recorded for this date.
                            </p>
                        )}
                    </section>

                    {/* Water */}
                    <section className="rounded-3xl border border-gray-800 bg-[#111111] p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                                <Droplets size={22} />
                            </div>

                            <div>
                                <h3 className="text-lg font-bold">
                                    Water Intake
                                </h3>
                                <p className="text-sm text-gray-400">
                                    Daily hydration record
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-400">
                                    Glasses consumed
                                </p>
                                <p className="text-2xl font-black text-blue-400">
                                    {water?.glasses ?? 0}/8
                                </p>
                            </div>

                            <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-700">
                                <div
                                    className="h-full rounded-full bg-blue-500 transition-all duration-500"
                                    style={{ width: `${waterProgress}%` }}
                                />
                            </div>

                            <p className="mt-3 text-xs text-gray-500">
                                {Math.round(waterProgress)}% of the daily 8-glass target
                            </p>
                        </div>
                    </section>

                    {/* Workouts */}
                    <section className="rounded-3xl border border-gray-800 bg-[#111111] p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                                <Dumbbell size={22} />
                            </div>

                            <div>
                                <h3 className="text-lg font-bold">
                                    Workout History
                                </h3>
                                <p className="text-sm text-gray-400">
                                    Exercises and completion status
                                </p>
                            </div>
                        </div>

                        {workouts.length > 0 ? (
                            <div className="space-y-3">
                                {workouts.map((workout) => (
                                    <div
                                        key={workout.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-[#191919] p-4"
                                    >
                                        <div>
                                            <p className="font-semibold">
                                                {workout.workoutName}
                                            </p>

                                            <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                                                <Clock size={13} />
                                                {workout.duration} minutes
                                            </p>
                                        </div>

                                        <span
                                            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${workout.completed
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-yellow-500/10 text-yellow-400"
                                                }`}
                                        >
                                            {workout.completed && (
                                                <CheckCircle2 size={14} />
                                            )}
                                            {workout.completed
                                                ? "Completed"
                                                : "Pending"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No workouts recorded for this date.
                            </p>
                        )}
                    </section>

                    {/* Weight */}
                    <section className="rounded-3xl border border-gray-800 bg-[#111111] p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-green-500/10 p-3 text-green-400">
                                <Weight size={22} />
                            </div>

                            <div>
                                <h3 className="text-lg font-bold">
                                    Weight History
                                </h3>
                                <p className="text-sm text-gray-400">
                                    Weight recorded on the selected date
                                </p>
                            </div>
                        </div>

                        {latestWeight ? (
                            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                                <p className="text-3xl font-black text-green-400">
                                    {latestWeight.weight} kg
                                </p>
                                <p className="mt-2 text-sm text-gray-400">
                                    Recorded on {latestWeight.recordDate}
                                </p>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No weight record for this date.
                            </p>
                        )}
                    </section>

                    {/* Body Measurements */}
                    <section className="rounded-3xl border border-gray-800 bg-[#111111] p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-pink-500/10 p-3 text-pink-400">
                                <Ruler size={22} />
                            </div>

                            <div>
                                <h3 className="text-lg font-bold">
                                    Body Measurements
                                </h3>
                                <p className="text-sm text-gray-400">
                                    Measurements recorded in centimetres
                                </p>
                            </div>
                        </div>

                        {latestMeasurement ? (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                                {[
                                    { label: "Waist", value: latestMeasurement.waist },
                                    { label: "Hips", value: latestMeasurement.hips },
                                    { label: "Chest", value: latestMeasurement.chest },
                                    { label: "Arms", value: latestMeasurement.arms },
                                    { label: "Thighs", value: latestMeasurement.thighs },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-xl border border-gray-800 bg-[#191919] p-4"
                                    >
                                        <p className="text-sm text-gray-400">
                                            {item.label}
                                        </p>
                                        <p className="mt-2 text-xl font-bold">
                                            {item.value ?? "—"}
                                            {item.value !== null ? " cm" : ""}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No body measurements recorded for this date.
                            </p>
                        )}
                    </section>
                </>
            ) : null}

            <p className="pb-3 text-center text-xs text-gray-600">
                FITLIFE • YOUR JOURNEY • YOUR PROGRESS
            </p>
        </div>
    );
}

export default FitnessHistory;
