
import { useEffect, useState } from "react";

interface Workout {
    id: number;
    workoutName: string;
    completed: boolean;
    duration: number;
    workoutDate: string;
}

interface Exercise {
    workoutName: string;
    duration: number;
    sets: string;
    reps: string;
    rest: string;
    tip: string;
}

const API_URL = "http://localhost:8080/api/workouts";

const exerciseImages: Record<string, string> = {
    "Bodyweight Squats": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Sumo Squats": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600",
    "Glute Bridges": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Knee Push-ups": "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=600",
    "Wall Push-ups": "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=600",
    "Dumbbell Rows": "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600",
    "Shoulder Press": "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600",
    "Bicep Curls": "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600",
    "Plank Hold": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Reverse Lunges": "https://www.gofitnessplan.com/images/exercises/mixed/backward-lunges.jpg",
    "Hip Thrusts": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Bird Dog": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Step-ups": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Calf Raises": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600",
    "Dead Bug": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Brisk Walking": "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600",
    "Marching in Place": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Standing Knee Raises": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Step Touches": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Low-impact Jumping Jacks": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Mountain Climbers": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Standing Side Leg Raises": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Standing Calf Raises": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600",
    "Glute Kickbacks": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Donkey Kicks": "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
    "Bicycle Crunches": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
    "Side Lunges": "https://images.unsplash.com/photo-1434608519344-49d77a699ded?w=600"
};

const exerciseInstructions: Record<string, string[]> = {
    "Bodyweight Squats": [
        "Stand with your feet about shoulder-width apart.",
        "Keep your chest lifted and push your hips backwards.",
        "Bend your knees and lower yourself comfortably.",
        "Push through your heels to stand up again."
    ],
    "Sumo Squats": [
        "Stand with your feet wider than shoulder-width apart.",
        "Turn your toes slightly outward.",
        "Bend your knees and lower your hips slowly.",
        "Push through your feet and return to standing."
    ],
    "Glute Bridges": [
        "Lie on your back with knees bent and feet flat.",
        "Keep your arms relaxed beside your body.",
        "Squeeze your glutes and lift your hips.",
        "Pause briefly and lower your hips slowly."
    ],
    "Knee Push-ups": [
        "Place your hands on the floor slightly wider than your shoulders.",
        "Keep your knees on the floor and your body straight from head to knees.",
        "Bend your elbows and lower your chest.",
        "Push through your hands to return to the starting position."
    ],
    "Wall Push-ups": [
        "Stand facing a wall at arm's length.",
        "Place both palms on the wall at shoulder height.",
        "Bend your elbows and bring your chest towards the wall.",
        "Push against the wall to straighten your arms."
    ],
    "Dumbbell Rows": [
        "Hold light dumbbells in both hands.",
        "Bend slightly at your hips while keeping your back straight.",
        "Pull the dumbbells towards your waist.",
        "Lower the weights slowly and with control."
    ],
    "Shoulder Press": [
        "Hold light dumbbells near shoulder level.",
        "Stand or sit with your back comfortably straight.",
        "Press the dumbbells upwards without locking your elbows.",
        "Lower them slowly back to shoulder height."
    ],
    "Bicep Curls": [
        "Stand with a dumbbell in each hand.",
        "Keep your elbows close to your sides.",
        "Bend your elbows to bring the weights towards your shoulders.",
        "Lower the dumbbells slowly."
    ],
    "Plank Hold": [
        "Place your forearms on the floor with elbows below your shoulders.",
        "Extend your legs behind you.",
        "Keep your body in a straight line and tighten your stomach.",
        "Hold the position while breathing normally."
    ],
    "Reverse Lunges": [
        "Stand upright with feet hip-width apart.",
        "Take one step backwards.",
        "Bend both knees comfortably while keeping your chest upright.",
        "Push through your front foot to return to standing.",
        "Repeat on the other leg."
    ],
    "Hip Thrusts": [
        "Sit with your upper back supported against a stable bench or sofa.",
        "Keep your knees bent and feet flat on the floor.",
        "Push through your heels and lift your hips.",
        "Squeeze your glutes gently at the top.",
        "Lower your hips with control."
    ],
    "Bird Dog": [
        "Start on your hands and knees.",
        "Keep your back straight and stomach gently engaged.",
        "Extend your right arm and left leg.",
        "Return slowly and repeat on the opposite side."
    ],
    "Step-ups": [
        "Stand in front of a stable, low step.",
        "Place one whole foot on the step.",
        "Push through that foot to step up.",
        "Step down carefully and repeat with the other leg."
    ],
    "Calf Raises": [
        "Stand upright with feet hip-width apart.",
        "Hold a wall or chair for balance if needed.",
        "Raise your heels slowly and stand on your toes.",
        "Lower your heels gently to the floor."
    ],
    "Standing Calf Raises": [
        "Stand with your feet hip-width apart.",
        "Hold a stable support if needed.",
        "Lift your heels while keeping your knees straight but relaxed.",
        "Lower slowly and repeat."
    ],
    "Dead Bug": [
        "Lie on your back with arms pointing upwards.",
        "Bend your knees to about 90 degrees.",
        "Slowly extend your right arm and left leg.",
        "Return to the starting position and switch sides.",
        "Keep your lower back comfortably supported."
    ],
    "Brisk Walking": [
        "Choose a safe, comfortable walking route.",
        "Start with a gentle pace to warm up.",
        "Walk a little faster while still being able to talk.",
        "Slow down gradually before finishing."
    ],
    "Marching in Place": [
        "Stand upright with your feet hip-width apart.",
        "Lift one knee comfortably.",
        "Lower it and lift the opposite knee.",
        "Continue alternating while moving your arms naturally."
    ],
    "Standing Knee Raises": [
        "Stand upright with your feet hip-width apart.",
        "Lift one knee towards your waist comfortably.",
        "Lower your foot slowly.",
        "Repeat with the opposite knee."
    ],
    "Step Touches": [
        "Stand with your feet together.",
        "Step to your right side.",
        "Bring your left foot towards your right foot.",
        "Repeat towards the left side."
    ],
    "Low-impact Jumping Jacks": [
        "Stand upright with feet together.",
        "Step one foot out to the side while raising your arms.",
        "Bring your foot back and lower your arms.",
        "Repeat on the opposite side without jumping."
    ],
    "Mountain Climbers": [
        "Start in a high plank position with hands below shoulders.",
        "Keep your body in a straight line.",
        "Bring one knee towards your chest.",
        "Return it and alternate with the other knee.",
        "Move slowly and maintain control."
    ],
    "Standing Side Leg Raises": [
        "Stand upright and hold a stable support.",
        "Keep your body straight.",
        "Lift one leg out to the side without leaning.",
        "Lower it slowly and repeat on the other side."
    ],
    "Glute Kickbacks": [
        "Start on your hands and knees.",
        "Keep your stomach gently engaged.",
        "Move one leg backwards and upwards without arching your back.",
        "Lower it slowly and switch legs."
    ],
    "Donkey Kicks": [
        "Start on your hands and knees.",
        "Keep one knee bent at about 90 degrees.",
        "Lift that foot upwards while keeping your hips steady.",
        "Lower your knee slowly and switch sides."
    ],
    "Bicycle Crunches": [
        "Lie on your back with knees bent and hands lightly behind your head.",
        "Lift your shoulders slightly off the floor.",
        "Bring one knee towards your chest while rotating the opposite shoulder towards it.",
        "Alternate sides slowly without pulling your neck."
    ],
    "Side Lunges": [
        "Stand with your feet wider than hip-width apart.",
        "Bend one knee and move your hips towards that side.",
        "Keep the other leg comfortably straight.",
        "Push through your bent leg to return to the middle.",
        "Repeat on the other side."
    ]
};

const workoutPlans: Record<string, Exercise[][]> = {
    "Gain Weight": [
        [
            { workoutName: "Bodyweight Squats", duration: 10, sets: "3 sets", reps: "12 reps", rest: "60 sec", tip: "Build leg strength" },
            { workoutName: "Glute Bridges", duration: 8, sets: "3 sets", reps: "15 reps", rest: "45 sec", tip: "Strengthen glutes" },
            { workoutName: "Knee Push-ups", duration: 8, sets: "3 sets", reps: "8 reps", rest: "60 sec", tip: "Build upper-body strength" },
            { workoutName: "Dumbbell Rows", duration: 8, sets: "3 sets", reps: "10 reps", rest: "60 sec", tip: "Use light dumbbells" },
            { workoutName: "Plank Hold", duration: 5, sets: "2 sets", reps: "20 seconds", rest: "45 sec", tip: "Keep your core tight" }
        ],
        [
            { workoutName: "Reverse Lunges", duration: 10, sets: "3 sets", reps: "10 each leg", rest: "60 sec", tip: "Move slowly and steadily" },
            { workoutName: "Hip Thrusts", duration: 10, sets: "3 sets", reps: "12 reps", rest: "60 sec", tip: "Pause at the top" },
            { workoutName: "Shoulder Press", duration: 8, sets: "3 sets", reps: "10 reps", rest: "60 sec", tip: "Use light dumbbells" },
            { workoutName: "Wall Push-ups", duration: 6, sets: "2 sets", reps: "12 reps", rest: "45 sec", tip: "Keep your body straight" },
            { workoutName: "Bird Dog", duration: 5, sets: "2 sets", reps: "10 each side", rest: "30 sec", tip: "Keep your back steady" }
        ],
        [
            { workoutName: "Sumo Squats", duration: 10, sets: "3 sets", reps: "12 reps", rest: "60 sec", tip: "Keep knees aligned" },
            { workoutName: "Step-ups", duration: 8, sets: "3 sets", reps: "10 each leg", rest: "60 sec", tip: "Use a stable low step" },
            { workoutName: "Bicep Curls", duration: 8, sets: "3 sets", reps: "10 reps", rest: "45 sec", tip: "Use comfortable weights" },
            { workoutName: "Calf Raises", duration: 6, sets: "3 sets", reps: "15 reps", rest: "45 sec", tip: "Move with control" },
            { workoutName: "Dead Bug", duration: 5, sets: "2 sets", reps: "10 each side", rest: "30 sec", tip: "Keep your lower back steady" }
        ]
    ],
    "Lose Weight": [
        [
            { workoutName: "Brisk Walking", duration: 15, sets: "1 session", reps: "15 minutes", rest: "As needed", tip: "Walk at a comfortable pace" },
            { workoutName: "Marching in Place", duration: 5, sets: "2 sets", reps: "1 minute", rest: "30 sec", tip: "Keep moving steadily" },
            { workoutName: "Bodyweight Squats", duration: 8, sets: "2 sets", reps: "12 reps", rest: "45 sec", tip: "Keep your knees aligned" },
            { workoutName: "Wall Push-ups", duration: 6, sets: "2 sets", reps: "10 reps", rest: "45 sec", tip: "Keep your body straight" },
            { workoutName: "Standing Knee Raises", duration: 5, sets: "2 sets", reps: "12 each side", rest: "30 sec", tip: "Engage your core" }
        ],
        [
            { workoutName: "Step Touches", duration: 8, sets: "2 sets", reps: "2 minutes", rest: "30 sec", tip: "Move side to side" },
            { workoutName: "Low-impact Jumping Jacks", duration: 6, sets: "2 sets", reps: "30 seconds", rest: "30 sec", tip: "Step instead of jumping" },
            { workoutName: "Reverse Lunges", duration: 8, sets: "2 sets", reps: "10 each leg", rest: "45 sec", tip: "Hold a chair for balance if needed" },
            { workoutName: "Mountain Climbers", duration: 5, sets: "2 sets", reps: "20 seconds", rest: "45 sec", tip: "Go slowly if needed" },
            { workoutName: "Plank Hold", duration: 5, sets: "2 sets", reps: "15 seconds", rest: "45 sec", tip: "Keep your back straight" }
        ],
        [
            { workoutName: "Brisk Walking", duration: 15, sets: "1 session", reps: "15 minutes", rest: "As needed", tip: "Choose a comfortable route" },
            { workoutName: "Standing Side Leg Raises", duration: 6, sets: "2 sets", reps: "12 each leg", rest: "30 sec", tip: "Hold support if needed" },
            { workoutName: "Glute Bridges", duration: 8, sets: "2 sets", reps: "12 reps", rest: "45 sec", tip: "Pause at the top" },
            { workoutName: "Bird Dog", duration: 6, sets: "2 sets", reps: "10 each side", rest: "30 sec", tip: "Move slowly" },
            { workoutName: "Standing Calf Raises", duration: 5, sets: "2 sets", reps: "15 reps", rest: "30 sec", tip: "Keep your balance" }
        ]
    ],
    "Body Toning": [
        [
            { workoutName: "Sumo Squats", duration: 10, sets: "3 sets", reps: "12 reps", rest: "45 sec", tip: "Focus on controlled movement" },
            { workoutName: "Reverse Lunges", duration: 8, sets: "3 sets", reps: "10 each leg", rest: "45 sec", tip: "Keep your upper body upright" },
            { workoutName: "Glute Kickbacks", duration: 8, sets: "3 sets", reps: "12 each leg", rest: "30 sec", tip: "Avoid arching your back" },
            { workoutName: "Knee Push-ups", duration: 6, sets: "2 sets", reps: "8 reps", rest: "45 sec", tip: "Keep your core engaged" },
            { workoutName: "Plank Hold", duration: 5, sets: "2 sets", reps: "20 seconds", rest: "45 sec", tip: "Keep your body aligned" }
        ],
        [
            { workoutName: "Glute Bridges", duration: 8, sets: "3 sets", reps: "15 reps", rest: "45 sec", tip: "Squeeze your glutes" },
            { workoutName: "Donkey Kicks", duration: 8, sets: "3 sets", reps: "12 each leg", rest: "30 sec", tip: "Keep your back steady" },
            { workoutName: "Dumbbell Rows", duration: 8, sets: "3 sets", reps: "10 reps", rest: "45 sec", tip: "Use light dumbbells" },
            { workoutName: "Bicycle Crunches", duration: 6, sets: "2 sets", reps: "12 each side", rest: "30 sec", tip: "Move without pulling your neck" },
            { workoutName: "Standing Calf Raises", duration: 5, sets: "2 sets", reps: "15 reps", rest: "30 sec", tip: "Use a wall for balance" }
        ],
        [
            { workoutName: "Bodyweight Squats", duration: 8, sets: "3 sets", reps: "12 reps", rest: "45 sec", tip: "Keep your heels grounded" },
            { workoutName: "Side Lunges", duration: 8, sets: "2 sets", reps: "10 each side", rest: "45 sec", tip: "Move within a comfortable range" },
            { workoutName: "Shoulder Press", duration: 8, sets: "3 sets", reps: "10 reps", rest: "45 sec", tip: "Use light dumbbells" },
            { workoutName: "Dead Bug", duration: 6, sets: "2 sets", reps: "10 each side", rest: "30 sec", tip: "Keep your core steady" },
            { workoutName: "Bird Dog", duration: 5, sets: "2 sets", reps: "10 each side", rest: "30 sec", tip: "Avoid twisting your hips" }
        ]
    ]
};

function WorkoutTracker({
    goal,
    experience,
    onWorkoutTimeChange
}: {
    goal: string;
    experience: string;
    onWorkoutTimeChange: (minutes: number) => void;
}) {
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

    const availablePlans = workoutPlans[goal] || workoutPlans["Body Toning"];
    const dayIndex = (new Date().getDate() - 1) % availablePlans.length;
    const dailyPlan = availablePlans[dayIndex];

    // Load only today's planned workouts and remove duplicates.
    useEffect(() => {
        let cancelled = false;

        async function loadWorkouts() {
            setLoading(true);
            setMessage("");

            try {
                const response = await fetch(API_URL, {
                    credentials: "include"
                });

                if (!response.ok) {
                    throw new Error("Unable to load workouts");
                }

                let data: Workout[] = await response.json();

                const existingNames = new Set(
                    data.map(workout => workout.workoutName)
                );

                // Create exercises that are missing from today's records.
                for (const exercise of dailyPlan) {
                    if (!existingNames.has(exercise.workoutName)) {
                        const saved = await fetch(API_URL, {
                            method: "POST",
                            credentials: "include",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                workoutName: exercise.workoutName,
                                completed: false,
                                duration: exercise.duration
                            })
                        });

                        if (!saved.ok) {
                            throw new Error("Unable to create workouts");
                        }

                        existingNames.add(exercise.workoutName);
                    }
                }

                const updatedResponse = await fetch(API_URL, {
                    credentials: "include"
                });

                if (!updatedResponse.ok) {
                    throw new Error("Unable to reload workouts");
                }

                data = await updatedResponse.json();

                if (cancelled) return;

                const planNames = new Set(
                    dailyPlan.map(exercise => exercise.workoutName)
                );

                const todayPlanWorkouts = data.filter(workout =>
                    planNames.has(workout.workoutName)
                );

                // Keep one record per exercise.
                // Prefer a completed record if duplicates exist.
                const uniqueWorkouts = new Map<string, Workout>();

                todayPlanWorkouts.forEach(workout => {
                    const existing = uniqueWorkouts.get(workout.workoutName);

                    if (
                        !existing ||
                        (!existing.completed && workout.completed)
                    ) {
                        uniqueWorkouts.set(workout.workoutName, workout);
                    }
                });

                setWorkouts(Array.from(uniqueWorkouts.values()));

            } catch {
                if (!cancelled) {
                    setMessage(
                        "Unable to load workouts. Please check the backend and login."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadWorkouts();

        return () => {
            cancelled = true;
        };
    }, [goal, experience]);

    // Calculate duration using unique completed exercises only.
    useEffect(() => {
        const total = workouts
            .filter(workout => workout.completed)
            .reduce(
                (sum, workout) => sum + (workout.duration || 0),
                0
            );

        onWorkoutTimeChange(total);
    }, [workouts, onWorkoutTimeChange]);

    async function completeWorkout(id: number) {
        try {
            const response = await fetch(
                `${API_URL}/${id}?completed=true`,
                {
                    method: "PUT",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Unable to update workout");
            }

            const updatedWorkout: Workout = await response.json();

            setWorkouts(previous =>
                previous.map(workout =>
                    workout.id === id ? updatedWorkout : workout
                )
            );

            setMessage("Workout completed successfully!");

        } catch {
            setMessage("Unable to save workout completion.");
        }
    }

    if (loading) {
        return (
            <div className="rounded-2xl bg-[#191a1f] p-8 text-center text-gray-400">
                Loading your workout plan...
            </div>
        );
    }

    const completedCount = workouts.filter(
        workout => workout.completed
    ).length;

    const progress = dailyPlan.length
        ? Math.min(
            100,
            Math.round((completedCount / dailyPlan.length) * 100)
        )
        : 0;

    return (
        <div className="rounded-2xl border border-[#34353d] bg-[#191a1f] p-5 text-white shadow-xl md:p-8">

            {/* Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-widest text-red-400">
                        YOUR DAILY TRAINING
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                        Today's Workout Plan
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                        {goal} • {experience} level
                    </p>
                </div>

                <div className="rounded-xl border border-red-900/40 bg-[#292026] px-5 py-3 text-center">
                    <p className="text-3xl font-bold text-red-400">
                        {progress}%
                    </p>
                    <p className="text-xs text-gray-400">
                        Completed
                    </p>
                </div>
            </div>

            {/* Progress */}
            <div className="mb-7 rounded-xl border border-[#34353d] bg-[#202127] p-4">
                <div className="mb-3 flex justify-between text-sm">
                    <span className="text-gray-400">
                        Daily workout progress
                    </span>

                    <span className="font-semibold text-white">
                        {completedCount}/{dailyPlan.length} exercises
                    </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#34353d]">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-400 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Exercise Cards */}
            <div className="space-y-5">
                {dailyPlan.map((exercise, index) => {
                    const workout = workouts.find(
                        item => item.workoutName === exercise.workoutName
                    );

                    const instructions =
                        exerciseInstructions[exercise.workoutName] || [];

                    const adjustedSets =
                        experience === "Beginner"
                            ? exercise.sets.replace("3 sets", "2 sets")
                            : exercise.sets;

                    const isExpanded =
                        expandedExercise === exercise.workoutName;

                    return (
                        <div
                            key={exercise.workoutName}
                            className={`overflow-hidden rounded-xl border transition-all ${workout?.completed
                                ? "border-green-900/60 bg-[#202b25]"
                                : "border-[#34353d] bg-[#22232a] hover:border-red-500/50"
                                }`}
                        >
                            <div className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:p-5">

                                {/* Image */}
                                <div className="relative shrink-0">
                                    <img
                                        src={
                                            exerciseImages[exercise.workoutName] ||
                                            "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600"
                                        }
                                        alt={exercise.workoutName}
                                        className="h-44 w-full rounded-xl border border-[#454650] object-cover md:w-48"
                                    />

                                    <span className="absolute left-3 top-3 rounded-lg bg-black/75 px-3 py-1 text-xs font-semibold text-white">
                                        EXERCISE {index + 1}
                                    </span>
                                </div>

                                {/* Exercise Details */}
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-lg font-bold">
                                            {exercise.workoutName}
                                        </h3>

                                        {workout?.completed && (
                                            <span className="rounded-full bg-green-900/40 px-3 py-1 text-xs text-green-300">
                                                ✓ Completed
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-2 text-sm text-red-400">
                                        💡 {exercise.tip}
                                    </p>

                                    {/* Exercise Information */}
                                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                        <div className="rounded-lg bg-[#303139] p-3">
                                            <p className="text-xs text-gray-400">
                                                SETS
                                            </p>
                                            <p className="mt-1 font-semibold">
                                                {adjustedSets}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-[#303139] p-3">
                                            <p className="text-xs text-gray-400">
                                                REPS
                                            </p>
                                            <p className="mt-1 font-semibold">
                                                {exercise.reps}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-[#303139] p-3">
                                            <p className="text-xs text-gray-400">
                                                REST
                                            </p>
                                            <p className="mt-1 font-semibold">
                                                {exercise.rest}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="mt-3 text-xs text-gray-400">
                                        ◷ Estimated duration: {exercise.duration} minutes
                                    </p>

                                    {/* Instructions Button */}
                                    <button
                                        onClick={() =>
                                            setExpandedExercise(
                                                isExpanded
                                                    ? null
                                                    : exercise.workoutName
                                            )
                                        }
                                        className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/40 bg-[#302329] px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-[#422b32]"
                                    >
                                        <span>📖</span>

                                        {isExpanded
                                            ? "Hide Instructions"
                                            : "How to Perform"}

                                        <span>
                                            {isExpanded ? "▲" : "▼"}
                                        </span>
                                    </button>

                                    {/* Step-by-Step Instructions */}
                                    {isExpanded && (
                                        <div className="mt-4 rounded-xl border border-[#454650] bg-[#191a1f] p-4">
                                            <h4 className="mb-4 font-semibold text-white">
                                                Step-by-Step Guide
                                            </h4>

                                            <div className="space-y-4">
                                                {instructions.map(
                                                    (instruction, stepIndex) => (
                                                        <div
                                                            key={stepIndex}
                                                            className="flex items-start gap-3"
                                                        >
                                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                                                                {stepIndex + 1}
                                                            </span>

                                                            <p className="pt-1 text-sm leading-6 text-gray-300">
                                                                {instruction}
                                                            </p>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Completion Button */}
                                    <button
                                        onClick={() =>
                                            workout &&
                                            completeWorkout(workout.id)
                                        }
                                        disabled={!workout || workout.completed}
                                        className={`mt-4 w-full rounded-lg px-5 py-3 text-sm font-semibold transition md:w-auto ${workout?.completed
                                            ? "cursor-not-allowed bg-green-900/40 text-green-300"
                                            : "bg-red-600 text-white hover:bg-red-700"
                                            }`}
                                    >
                                        {workout?.completed
                                            ? "✓ Workout Completed"
                                            : "Mark as Completed"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Status Message */}
            {message && (
                <p className="mt-5 rounded-lg border border-[#34353d] bg-[#25262e] p-3 text-sm text-gray-300">
                    {message}
                </p>
            )}

            {/* Recovery Reminder */}
            <div className="mt-7 rounded-xl border border-blue-900/40 bg-[#202630] p-5">
                <h3 className="font-bold text-blue-300">
                    🧘 Recovery & Safety
                </h3>

                <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-400">
                    <li>• Warm up before starting your workout.</li>
                    <li>• Maintain correct posture and use comfortable weights.</li>
                    <li>• Breathe normally and rest between sets.</li>
                    <li>• Stay hydrated throughout your workout.</li>
                    <li>• Stop if you experience pain, dizziness or discomfort.</li>
                    <li>• Give your muscles enough time to recover.</li>
                </ul>
            </div>

            {/* Completion Message */}
            {progress === 100 && (
                <div className="mt-5 rounded-xl border border-green-800/50 bg-green-950/30 p-5 text-center">
                    <p className="text-xl font-bold text-green-400">
                        🎉 Amazing Work!
                    </p>

                    <p className="mt-2 text-sm text-gray-300">
                        You completed all today's planned exercises. Keep up the consistency!
                    </p>
                </div>
            )}
        </div>
    );
}

export default WorkoutTracker;
