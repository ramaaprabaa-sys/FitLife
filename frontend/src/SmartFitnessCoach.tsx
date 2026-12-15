
import { useEffect, useMemo, useState } from "react";
import {
    Sparkles,
    Target,
    Dumbbell,
    Utensils,
    Droplets,
    Moon,
    Heart,
    Flame,
    CheckCircle2,
    TrendingUp,
    Weight,
    Activity,
    RefreshCw,
} from "lucide-react";

const API = "http://localhost:8080";

interface Profile {
    age?: number;
    height?: number;
    currentWeight?: number;
    targetWeight?: number;
    experience?: string;
    goal?: string;
}

interface Workout {
    id: number;
    workoutName: string;
    completed: boolean;
    duration: number;
    workoutDate: string;
}

interface WeightRecord {
    id: number;
    currentWeight?: number;
    weight?: number;
    recordDate?: string;
    date?: string;
}

interface Measurement {
    id: number;
    waist: number | null;
    hips: number | null;
    chest: number | null;
    arms: number | null;
    thighs: number | null;
    recordDate: string;
}

interface Props {
    goal: string;
}

function SmartFitnessCoach({ goal }: Props) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [weights, setWeights] = useState<WeightRecord[]>([]);
    const [measurements, setMeasurements] = useState<Measurement[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadCoachData() {
        setLoading(true);
        setError("");

        try {
            const endpoints = [
                "/api/profile",
                "/api/workouts/weekly",
                "/api/weight",
                "/api/measurements",
            ];

            const responses = await Promise.all(
                endpoints.map((endpoint) =>
                    fetch(`${API}${endpoint}`, { credentials: "include" })
                )
            );

            if (responses.some((response) => !response.ok)) {
                throw new Error("Some fitness records could not be loaded.");
            }

            const [profileData, workoutData, weightData, measurementData] =
                await Promise.all(responses.map((response) => response.json()));

            setProfile(profileData);
            setWorkouts(Array.isArray(workoutData) ? workoutData : []);
            setWeights(Array.isArray(weightData) ? weightData : []);
            setMeasurements(
                Array.isArray(measurementData) ? measurementData : []
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your fitness information."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCoachData();
    }, []);

    const activeGoal = profile?.goal || goal || "General fitness";
    const normalizedGoal = activeGoal.toLowerCase();

    const advice = useMemo(() => {
        if (normalizedGoal.includes("gain")) {
            return {
                title: "Build Strength & Gain Healthy Weight",
                description:
                    "Focus on gradual progress, balanced meals and consistent strength training.",
                nutrition:
                    "Eat regular balanced meals and include energy-rich nutritious foods.",
                protein:
                    "Include protein sources such as eggs, milk, paneer, dal and curd.",
                workout:
                    "Prioritize strength training and allow your muscles time to recover.",
                foods: ["Eggs", "Milk", "Paneer", "Peanuts", "Rice", "Dal"],
                exercises: ["Squats", "Push-ups", "Lunges", "Glute bridges"],
            };
        }

        if (normalizedGoal.includes("lose")) {
            return {
                title: "Lose Weight in a Healthy Way",
                description:
                    "Build sustainable habits through balanced nutrition and regular movement.",
                nutrition:
                    "Choose balanced portions and avoid extreme dieting or skipping meals.",
                protein:
                    "Include protein-rich foods to help maintain muscle.",
                workout:
                    "Combine strength training with regular walking or cardio.",
                foods: ["Dal", "Curd", "Eggs", "Vegetables", "Fruits", "Paneer"],
                exercises: ["Walking", "Squats", "Planks", "Modified push-ups"],
            };
        }

        return {
            title: "Build a Stronger, Toned Body",
            description:
                "Improve strength, endurance and muscle definition through consistent training.",
            nutrition:
                "Eat balanced meals that support your daily activity and recovery.",
            protein:
                "Include protein sources such as paneer, eggs, milk, dal and curd.",
            workout:
                "Combine resistance exercises with recovery and mobility.",
            foods: ["Paneer", "Eggs", "Milk", "Dal", "Nuts", "Curd"],
            exercises: [
                "Squats",
                "Glute bridges",
                "Lunges",
                "Dumbbell exercises",
            ],
        };
    }, [normalizedGoal]);

    const completedWorkouts = workouts.filter(
        (workout) => workout.completed
    );

    const totalMinutes = completedWorkouts.reduce(
        (total, workout) => total + (Number(workout.duration) || 0),
        0
    );

    const currentWeight = Number(
        profile?.currentWeight || 0
    );

    const targetWeight = Number(
        profile?.targetWeight || 0
    );

    const height = Number(profile?.height || 0);

    const bmi =
        currentWeight > 0 && height > 0
            ? currentWeight / Math.pow(height / 100, 2)
            : 0;

    const latestWeight = [...weights].sort((a, b) =>
        (b.recordDate || b.date || "").localeCompare(
            a.recordDate || a.date || ""
        )
    )[0];

    const latestRecordedWeight = latestWeight
        ? Number(latestWeight.currentWeight ?? latestWeight.weight ?? 0)
        : currentWeight;

    const weightDifference =
        currentWeight > 0 && latestRecordedWeight > 0
            ? latestRecordedWeight - currentWeight
            : 0;

    const latestMeasurement = [...measurements].sort((a, b) =>
        b.recordDate.localeCompare(a.recordDate)
    )[0];

    const previousMeasurement = [...measurements].sort((a, b) =>
        b.recordDate.localeCompare(a.recordDate)
    )[1];

    const measurementNames = [
        "waist",
        "hips",
        "chest",
        "arms",
        "thighs",
    ] as const;

    const measurementChanges = measurementNames
        .map((name) => {
            const latest = latestMeasurement?.[name];
            const previous = previousMeasurement?.[name];

            if (
                latest == null ||
                previous == null ||
                latest === previous
            ) {
                return null;
            }

            return {
                name: name.charAt(0).toUpperCase() + name.slice(1),
                difference: Number((latest - previous).toFixed(1)),
            };
        })
        .filter((item) => item !== null);

    const tips = [
        {
            icon: Utensils,
            title: "Nutrition guidance",
            description: advice.nutrition,
        },
        {
            icon: Heart,
            title: "Protein guidance",
            description: advice.protein,
        },
        {
            icon: Dumbbell,
            title: "Workout guidance",
            description: advice.workout,
        },
        {
            icon: Droplets,
            title: "Hydration",
            description:
                "Drink water regularly throughout the day, especially during exercise and hot weather.",
        },
        {
            icon: Moon,
            title: "Recovery",
            description:
                "Aim for 7–9 hours of sleep and give your muscles time to recover.",
        },
    ];

    if (loading) {
        return (
            <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-10 text-center">
                <RefreshCw className="mx-auto mb-3 animate-spin text-red-400" size={30} />
                <p className="font-semibold text-slate-300">
                    Analyzing your fitness progress...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <section className="relative overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-br from-[#321319] via-[#1d1b21] to-[#191a1f] p-7 md:p-9">
                <Sparkles
                    className="absolute right-6 top-6 text-red-400/20"
                    size={90}
                />

                <div className="relative z-10">
                    <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300">
                        <Sparkles size={15} />
                        PERSONALIZED FITNESS COACH
                    </div>

                    <h2 className="max-w-xl text-3xl font-black text-white md:text-4xl">
                        {advice.title}
                    </h2>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                        {advice.description}
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-sm font-bold text-red-300">
                        <Target size={18} />
                        Your goal: {activeGoal}
                    </div>
                </div>
            </section>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                    <button
                        onClick={loadCoachData}
                        className="ml-3 font-bold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            <section>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-black text-white">
                            Your Fitness Overview
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Based on your saved FitLife records.
                        </p>
                    </div>

                    <button
                        onClick={loadCoachData}
                        className="rounded-xl border border-[#303139] p-3 text-slate-300 hover:border-red-500 hover:text-red-400"
                        title="Refresh fitness data"
                    >
                        <RefreshCw size={18} />
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: "Current Weight",
                            value: currentWeight ? `${currentWeight} kg` : "Not available",
                            icon: Weight,
                        },
                        {
                            label: "Target Weight",
                            value: targetWeight ? `${targetWeight} kg` : "Not available",
                            icon: Target,
                        },
                        {
                            label: "Completed Workouts",
                            value: completedWorkouts.length,
                            icon: Dumbbell,
                        },
                        {
                            label: "Workout Minutes",
                            value: totalMinutes,
                            icon: Activity,
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-[#303139] bg-[#191a1f] p-5"
                            >
                                <Icon className="mb-3 text-red-400" size={23} />
                                <p className="text-xs text-slate-500">{item.label}</p>
                                <h4 className="mt-2 text-2xl font-black text-white">
                                    {item.value}
                                </h4>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <TrendingUp className="text-red-400" size={21} />
                        <h3 className="text-lg font-black text-white">
                            Weight Insights
                        </h3>
                    </div>

                    <p className="text-sm text-slate-400">
                        Latest recorded weight
                    </p>
                    <p className="mt-2 text-3xl font-black text-white">
                        {latestRecordedWeight > 0
                            ? `${latestRecordedWeight} kg`
                            : "No records yet"}
                    </p>

                    {weightDifference !== 0 && (
                        <p className="mt-2 text-xs text-slate-400">
                            Difference from profile weight:{" "}
                            {weightDifference > 0 ? "+" : ""}
                            {weightDifference.toFixed(1)} kg
                        </p>
                    )}

                    {targetWeight > 0 && latestRecordedWeight > 0 && (
                        <p className="mt-3 text-sm text-slate-400">
                            Difference from target:{" "}
                            {Math.abs(latestRecordedWeight - targetWeight).toFixed(1)} kg
                        </p>
                    )}

                    {bmi > 0 && (
                        <p className="mt-3 text-xs text-slate-500">
                            Calculated BMI: {bmi.toFixed(1)}. BMI is a screening measure,
                            not a complete assessment of health.
                        </p>
                    )}
                </div>

                <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <Activity className="text-red-400" size={21} />
                        <h3 className="text-lg font-black text-white">
                            Body Measurement Insights
                        </h3>
                    </div>

                    {!latestMeasurement ? (
                        <p className="text-sm text-slate-400">
                            Add body measurements in the Progress section to see comparisons.
                        </p>
                    ) : measurementChanges.length === 0 ? (
                        <p className="text-sm text-slate-400">
                            Add another measurement record to compare your progress.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {measurementChanges.map((item) => (
                                <div
                                    key={item.name}
                                    className="flex items-center justify-between border-b border-[#303139] pb-2"
                                >
                                    <span className="text-sm text-slate-300">
                                        {item.name}
                                    </span>
                                    <span className="text-sm font-bold text-white">
                                        {item.difference > 0 ? "+" : ""}
                                        {item.difference} cm
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section>
                <div className="mb-4">
                    <h3 className="text-xl font-black text-white">
                        Your Daily Recommendations
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Guidance based on your selected fitness goal.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    {tips.map((tip) => {
                        const Icon = tip.icon;

                        return (
                            <div
                                key={tip.title}
                                className="rounded-2xl border border-[#303139] bg-[#191a1f] p-5"
                            >
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                                    <Icon size={20} />
                                </div>

                                <h4 className="font-bold text-white">{tip.title}</h4>
                                <p className="mt-2 text-sm leading-6 text-slate-400">
                                    {tip.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <Utensils className="text-red-400" size={21} />
                        <h3 className="text-lg font-black text-white">
                            Suggested Foods
                        </h3>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {advice.foods.map((food) => (
                            <span
                                key={food}
                                className="rounded-full border border-[#393a42] bg-[#25262d] px-4 py-2 text-sm text-slate-300"
                            >
                                {food}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <Dumbbell className="text-red-400" size={21} />
                        <h3 className="text-lg font-black text-white">
                            Exercise Suggestions
                        </h3>
                    </div>

                    <div className="space-y-3">
                        {advice.exercises.map((exercise) => (
                            <div key={exercise} className="flex items-center gap-3">
                                <CheckCircle2 size={17} className="text-red-400" />
                                <span className="text-sm text-slate-300">{exercise}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                        <Flame size={22} />
                    </div>
                    <div>
                        <h3 className="font-black text-white">
                            Your Coach's Reminder
                        </h3>
                        <p className="mt-1 text-sm text-slate-400">
                            Consistency matters more than perfection. Keep tracking your
                            workouts, weight and measurements to understand your progress.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default SmartFitnessCoach;
