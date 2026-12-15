
import { useEffect, useState } from "react";

type ChallengeDay = {
    id: number;
    dayNumber: number;
    taskName: string;
    completed: boolean;
    recordDate: string;
};

const API = "http://localhost:8080/api/challenge";

function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function FitnessChallenge() {
    const [days, setDays] = useState<ChallengeDay[]>([]);
    const [joined, setJoined] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function loadChallenge() {
        try {
            const response = await fetch(API, {
                credentials: "include",
            });

            if (!response.ok) {
                if (response.status === 404) {
                    setJoined(false);
                    setDays([]);
                    return;
                }
                throw new Error("Unable to load challenge");
            }

            const data: ChallengeDay[] = await response.json();
            setDays(data);
            setJoined(true);
        } catch (error) {
            console.error(error);
            setError("Unable to connect. Please check your backend and login.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadChallenge();
    }, []);

    async function joinChallenge() {
        setSaving(true);
        setError("");

        try {
            const response = await fetch(`${API}/join`, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) throw new Error("Unable to join challenge");

            await loadChallenge();
        } catch (error) {
            console.error(error);
            setError("Unable to join. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    async function completeToday(dayId: number) {
        setSaving(true);
        setError("");

        try {
            const response = await fetch(`${API}/complete/${dayId}`, {
                method: "PUT",
                credentials: "include",
            });

            if (!response.ok) throw new Error("Unable to complete task");

            await loadChallenge();
        } catch (error) {
            console.error(error);
            setError("Unable to complete today's task.");
        } finally {
            setSaving(false);
        }
    }

    const today = getLocalDate();

    const todayTask = days.find(
        (day) => day.recordDate === today
    );

    const completedDays = days.filter(
        (day) => day.completed
    ).length;

    const progress = Math.round((completedDays / 100) * 100);

    const missedDays = days.filter(
        (day) => day.recordDate < today && !day.completed
    ).length;

    const sortedDays = [...days].sort(
        (a, b) => a.recordDate.localeCompare(b.recordDate)
    );

    function getPreviousDate(dateString: string) {
        const date = new Date(dateString + "T12:00:00");
        date.setDate(date.getDate() - 1);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    let currentStreak = 0;

    const streakStartDate = todayTask?.completed
        ? today
        : getPreviousDate(today);

    for (let i = sortedDays.length - 1; i >= 0; i--) {
        const day = sortedDays[i];

        if (day.recordDate > streakStartDate) continue;
        if (day.recordDate === streakStartDate && !day.completed) break;

        if (day.completed) {
            currentStreak++;
        } else {
            break;
        }
    }

    let longestStreak = 0;
    let runningStreak = 0;

    sortedDays.forEach((day) => {
        if (day.completed) {
            runningStreak++;
            longestStreak = Math.max(longestStreak, runningStreak);
        } else {
            runningStreak = 0;
        }
    });

    const currentDay = days.length > 0
        ? Math.max(
            1,
            Math.min(
                100,
                Math.floor(
                    (new Date(today + "T12:00:00").getTime() -
                        new Date(days[0].recordDate + "T12:00:00").getTime()) /
                    86400000
                ) + 1
            )
        )
        : 0;

    const badges = [
        {
            name: "Starter",
            icon: "🌱",
            description: "Complete your first day.",
            unlocked: days.some(
                (day) => day.dayNumber === 1 && day.completed
            ),
        },
        {
            name: "7-Day Warrior",
            icon: "🔥",
            description: "Complete 7 consecutive days.",
            unlocked: longestStreak >= 7,
        },
        {
            name: "Consistency Champion",
            icon: "💪",
            description: "Complete 30 challenge days.",
            unlocked: completedDays >= 30,
        },
        {
            name: "Halfway Hero",
            icon: "⭐",
            description: "Reach Day 50 of your challenge.",
            unlocked: currentDay >= 50,
        },
        {
            name: "100-Day Legend",
            icon: "👑",
            description: "Complete all 100 challenge days.",
            unlocked: completedDays === 100,
        },
    ];

    const unlockedBadges = badges.filter(
        (badge) => badge.unlocked
    ).length;

    if (loading) {
        return (
            <div className="rounded-3xl border border-gray-800 bg-[#111111] p-8 text-gray-400">
                Loading your challenge...
            </div>
        );
    }

    return (
        <section className="mb-8 rounded-3xl border border-gray-800 bg-[#111111] p-5 text-white shadow-xl md:p-8">

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                        Fitness transformation
                    </p>
                    <h2 className="mt-2 text-2xl font-black md:text-3xl">
                        100-Day <span className="text-red-500">Challenge</span>
                    </h2>
                    <p className="mt-2 text-sm text-gray-400">
                        Small daily actions. Powerful long-term results.
                    </p>
                </div>

                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                    <p className="text-3xl">🏆</p>
                    <p className="mt-1 text-xs font-bold text-red-400">
                        100 DAYS
                    </p>
                </div>
            </div>

            {error && (
                <p className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </p>
            )}

            {!joined ? (
                <div className="rounded-2xl border border-gray-800 bg-[#171717] p-8 text-center">
                    <div className="mb-5 text-5xl">🔥</div>

                    <h3 className="text-2xl font-bold">
                        Ready to challenge yourself?
                    </h3>

                    <p className="mx-auto mb-6 mt-3 max-w-md text-sm text-gray-400">
                        Begin your 100-day fitness journey. Complete one daily task
                        at a time and build lasting consistency.
                    </p>

                    <button
                        onClick={joinChallenge}
                        disabled={saving}
                        className="rounded-xl bg-red-600 px-8 py-3.5 font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                        {saving ? "Joining..." : "Join 100-Day Challenge →"}
                    </button>
                </div>
            ) : (
                <>
                    <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {[
                            { label: "Current Day", value: `${currentDay}/100`, icon: "📅" },
                            { label: "Completed", value: `${completedDays}/100`, icon: "✓" },
                            { label: "Progress", value: `${progress}%`, icon: "📈" },
                            { label: "Missed Days", value: missedDays, icon: "⚡" },
                            { label: "Current Streak", value: `${currentStreak} days`, icon: "🔥" },
                            { label: "Longest Streak", value: `${longestStreak} days`, icon: "🏅" },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-gray-800 bg-[#171717] p-4 transition hover:border-red-500/40"
                            >
                                <p className="text-xl">{item.icon}</p>
                                <p className="mt-3 text-xl font-black text-white">
                                    {item.value}
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    {item.label}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mb-8 rounded-2xl border border-gray-800 bg-[#171717] p-5">
                        <div className="mb-3 flex justify-between gap-3 text-sm">
                            <span className="font-bold">Overall Challenge Progress</span>
                            <span className="font-bold text-red-400">{progress}%</span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-gray-700">
                            <div
                                className="h-full rounded-full bg-red-600 transition-all duration-700"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            {completedDays} of 100 challenge days completed.
                        </p>
                    </div>

                    <div className="mb-8 rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
                        <div className="mb-4 flex items-center gap-3">
                            <span className="text-3xl">🎯</span>
                            <div>
                                <h3 className="text-xl font-bold">Today's Challenge</h3>
                                <p className="text-xs text-gray-400">Your daily fitness task</p>
                            </div>
                        </div>

                        {todayTask ? (
                            <>
                                <p className="mb-5 text-lg font-semibold text-gray-200">
                                    Day {todayTask.dayNumber}: {todayTask.taskName}
                                </p>

                                {todayTask.completed ? (
                                    <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 font-bold text-green-400">
                                        ✓ Today's task completed! Great work!
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => completeToday(todayTask.id)}
                                        disabled={saving}
                                        className="w-full rounded-xl bg-red-600 py-3.5 font-bold text-white transition hover:bg-red-700 disabled:opacity-50 sm:w-auto sm:px-8"
                                    >
                                        {saving ? "Saving..." : "✓ Mark as Completed"}
                                    </button>
                                )}
                            </>
                        ) : (
                            <p className="text-sm text-gray-400">
                                Your challenge has not started yet or all 100 days are finished.
                            </p>
                        )}
                    </div>

                    <div className="mb-8">
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-xl font-bold">Achievement Badges</h3>
                                <p className="mt-1 text-xs text-gray-400">
                                    Earn rewards as you progress.
                                </p>
                            </div>

                            <span className="rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-bold text-red-400">
                                {unlockedBadges}/5 Unlocked
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {badges.map((badge) => (
                                <div
                                    key={badge.name}
                                    className={`rounded-2xl border p-5 ${badge.unlocked
                                            ? "border-red-500/40 bg-red-500/10"
                                            : "border-gray-800 bg-[#171717]"
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-3xl">
                                            {badge.unlocked ? badge.icon : "🔒"}
                                        </span>

                                        <div>
                                            <h4 className="font-bold">{badge.name}</h4>
                                            <p className={`mt-1 text-xs font-bold ${badge.unlocked
                                                    ? "text-red-400"
                                                    : "text-gray-500"
                                                }`}>
                                                {badge.unlocked ? "UNLOCKED" : "LOCKED"}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="mt-4 text-sm text-gray-400">
                                        {badge.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="mb-5">
                            <h3 className="text-xl font-bold">Your 100-Day History</h3>
                            <p className="mt-1 text-xs text-gray-400">
                                Follow your daily progress.
                            </p>
                        </div>

                        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                            {days.map((day) => (
                                <div
                                    key={day.id}
                                    title={`Day ${day.dayNumber}: ${day.taskName}`}
                                    className={`rounded-xl border p-3 text-center text-sm font-bold transition ${day.completed
                                            ? "border-green-500/30 bg-green-500/10 text-green-400"
                                            : day.recordDate < today
                                                ? "border-red-500/30 bg-red-500/10 text-red-400"
                                                : "border-gray-700 bg-[#171717] text-gray-500"
                                        }`}
                                >
                                    {day.dayNumber}
                                    <div className="mt-1 text-xs">
                                        {day.completed
                                            ? "✓"
                                            : day.recordDate < today
                                                ? "–"
                                                : "•"}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-5 text-xs text-gray-400">
                            <span>🟢 Completed</span>
                            <span>🔴 Missed</span>
                            <span>⚪ Upcoming</span>
                        </div>
                    </div>
                </>
            )}

            <p className="mt-8 text-center text-xs text-gray-600">
                FITLIFE • STAY CONSISTENT • BECOME STRONGER
            </p>
        </section>
    );
}

export default FitnessChallenge;
