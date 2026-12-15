
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Dumbbell,
    Clock,
    TrendingUp,
    CheckCircle2,
    Flame,
    Target,
    RefreshCw,
} from "lucide-react";

type Workout = {
    id: number;
    workoutName: string;
    completed: boolean;
    duration: number;
    workoutDate: string;
};

function getLocalDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function WeeklyWorkoutProgress() {
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadWeeklyWorkouts() {
            try {
                const response = await fetch(
                    "http://localhost:8080/api/workouts/weekly",
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to load weekly workouts");
                }

                const data: Workout[] = await response.json();
                setWorkouts(data);
            } catch (err) {
                console.error(err);
                setError("Unable to load workout progress.");
            } finally {
                setLoading(false);
            }
        }

        loadWeeklyWorkouts();
    }, []);

    const uniqueWorkouts = Array.from(
        workouts.reduce((map, workout) => {
            const key = `${workout.workoutDate}-${workout.workoutName}`;
            const existing = map.get(key);

            if (!existing) {
                map.set(key, workout);
            } else {
                map.set(key, {
                    ...existing,
                    completed: existing.completed || workout.completed,
                });
            }

            return map;
        }, new Map<string, Workout>()).values()
    );

    const today = new Date();
    const monday = new Date(today);
    const day = (today.getDay() + 6) % 7;

    monday.setDate(today.getDate() - day);
    monday.setHours(0, 0, 0, 0);

    const weekDays = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);

        const dateKey = getLocalDate(date);

        const dailyWorkouts = uniqueWorkouts.filter(
            (workout) => workout.workoutDate === dateKey
        );

        const completed = dailyWorkouts.filter(
            (workout) => workout.completed
        );

        const minutes = completed.reduce(
            (total, workout) => total + (workout.duration || 0),
            0
        );

        return {
            name: date.toLocaleDateString("en-US", {
                weekday: "short",
            }),
            date: dateKey,
            dayNumber: date.getDate(),
            isToday: dateKey === getLocalDate(today),
            completed: completed.length,
            total: dailyWorkouts.length,
            minutes,
        };
    });

    const totalCompleted = weekDays.reduce(
        (total, day) => total + day.completed,
        0
    );

    const totalMinutes = weekDays.reduce(
        (total, day) => total + day.minutes,
        0
    );

    const totalExercises = uniqueWorkouts.length;

    const completionRate =
        totalExercises > 0
            ? Math.round((totalCompleted / totalExercises) * 100)
            : 0;

    const activeDays = weekDays.filter(
        (day) => day.completed > 0
    ).length;

    const maxMinutes = Math.max(
        ...weekDays.map((day) => day.minutes),
        30
    );

    if (loading) {
        return (
            <section className="rounded-3xl border border-gray-800 bg-[#111111] p-10 text-center text-white">
                <RefreshCw className="mx-auto mb-3 animate-spin text-red-500" size={30} />
                <p className="text-gray-400">
                    Loading weekly workout progress...
                </p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="rounded-3xl border border-red-500/30 bg-[#111111] p-6 text-red-400">
                {error}
            </section>
        );
    }

    return (
        <section className="mb-8 space-y-6 rounded-3xl border border-gray-800 bg-[#101010] p-5 text-white shadow-xl md:p-7">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                        Stay Consistent
                    </p>

                    <h2 className="mt-2 text-2xl font-black md:text-3xl">
                        Weekly Workout <span className="text-red-500">Progress</span>
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                        Your weekly activity and workout consistency.
                    </p>
                </div>

                <div className="rounded-2xl bg-red-500/10 p-4 text-red-400">
                    <Dumbbell size={30} />
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <CheckCircle2 className="text-green-400" size={22} />
                    <h3 className="mt-3 text-3xl font-black text-green-400">
                        {totalCompleted}
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                        Completed Exercises
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <Clock className="text-blue-400" size={22} />
                    <h3 className="mt-3 text-3xl font-black text-blue-400">
                        {totalMinutes}
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                        Workout Minutes
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <TrendingUp className="text-red-400" size={22} />
                    <h3 className="mt-3 text-3xl font-black text-red-400">
                        {completionRate}%
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                        Completion Rate
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <Flame className="text-orange-400" size={22} />
                    <h3 className="mt-3 text-3xl font-black text-orange-400">
                        {activeDays}/7
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                        Active Days
                    </p>
                </div>
            </div>

            {/* Weekly Progress */}
            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold">Weekly Goal Progress</h3>
                        <p className="mt-1 text-xs text-gray-400">
                            Exercise completion across this week's records
                        </p>
                    </div>

                    <span className="text-xl font-black text-red-400">
                        {completionRate}%
                    </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-700">
                    <div
                        className="h-full rounded-full bg-red-500 transition-all duration-500"
                        style={{ width: `${completionRate}%` }}
                    />
                </div>
            </div>

            {/* Weekly Calendar */}
            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                <div className="mb-5 flex items-center gap-3">
                    <CalendarDays className="text-red-400" size={22} />
                    <div>
                        <h3 className="font-bold">Your Weekly Activity</h3>
                        <p className="text-xs text-gray-400">
                            Monday – Sunday
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
                    {weekDays.map((day) => (
                        <div
                            key={day.date}
                            className={`rounded-xl border p-3 text-center ${day.isToday
                                    ? "border-red-500 bg-red-500/10"
                                    : "border-gray-800 bg-[#101010]"
                                }`}
                        >
                            <p className="text-xs text-gray-400">
                                {day.name}
                            </p>

                            <p className={`my-2 text-xl font-black ${day.isToday ? "text-red-400" : "text-white"
                                }`}>
                                {day.dayNumber}
                            </p>

                            <div className="flex justify-center">
                                {day.completed > 0 ? (
                                    <CheckCircle2
                                        size={19}
                                        className="text-green-400"
                                    />
                                ) : (
                                    <span className="text-sm text-gray-600">
                                        —
                                    </span>
                                )}
                            </div>

                            <p className="mt-2 text-[10px] text-gray-400">
                                {day.completed} done
                            </p>

                            {day.isToday && (
                                <p className="mt-1 text-[10px] font-bold text-red-400">
                                    TODAY
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Daily Minutes Chart */}
            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                <div className="mb-6 flex items-center justify-between gap-3">
                    <div>
                        <h3 className="font-bold">Workout Duration</h3>
                        <p className="mt-1 text-xs text-gray-400">
                            Completed workout minutes per day
                        </p>
                    </div>

                    <Clock className="text-red-400" size={22} />
                </div>

                <div className="flex h-56 items-end justify-between gap-2 sm:gap-4">
                    {weekDays.map((day) => {
                        const height =
                            (day.minutes / maxMinutes) * 100;

                        return (
                            <div
                                key={day.date}
                                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                            >
                                <span className="text-xs font-semibold text-gray-300">
                                    {day.minutes > 0 ? `${day.minutes}m` : "0"}
                                </span>

                                <div className="flex h-36 w-full items-end justify-center">
                                    <div
                                        className={`w-full max-w-12 rounded-t-xl transition-all duration-500 ${day.isToday
                                                ? "bg-red-500"
                                                : "bg-red-500/50"
                                            }`}
                                        style={{
                                            height: day.minutes > 0
                                                ? `${Math.max(height, 5)}%`
                                                : "0%",
                                        }}
                                    />
                                </div>

                                <span className={`text-xs ${day.isToday
                                        ? "font-bold text-red-400"
                                        : "text-gray-500"
                                    }`}>
                                    {day.name}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Weekly Insight */}
            <div className="flex items-start gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
                <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                    <Target size={22} />
                </div>

                <div>
                    <h3 className="font-bold">Your Weekly Insight</h3>
                    <p className="mt-2 text-sm text-gray-400">
                        You completed {totalCompleted} exercises across {activeDays} active days
                        and spent {totalMinutes} minutes working out this week.
                        Keep building your consistency!
                    </p>
                </div>
            </div>

        </section>
    );
}

export default WeeklyWorkoutProgress;
