
import { useEffect, useState } from "react";
import {
    Activity, CalendarDays, Clock, Flame, TrendingUp,
    Trophy, Droplets, Utensils, Dumbbell, Weight,
    Ruler, RefreshCw, CheckCircle2, Target
} from "lucide-react";

const API = "http://localhost:8080";

type Workout = {
    id: number;
    workoutName: string;
    completed: boolean;
    duration: number;
    workoutDate: string;
};

type Meal = {
    id: number;
    mealName: string;
    calories: number;
    protein: number;
    mealDate: string;
};

type Water = {
    glasses: number;
    recordDate: string;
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

type ChallengeDay = {
    id: number;
    dayNumber: number;
    taskName: string;
    completed: boolean;
    recordDate: string;
};

function getToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <section className={`rounded-2xl border border-gray-800 bg-[#141414] p-5 shadow-lg ${className}`}>
            {children}
        </section>
    );
}

function FitnessReports() {
    const [selectedDate, setSelectedDate] = useState(getToday());
    const [meals, setMeals] = useState<Meal[]>([]);
    const [water, setWater] = useState<Water | null>(null);
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [monthlyWorkouts, setMonthlyWorkouts] = useState<Workout[]>([]);
    const [weights, setWeights] = useState<WeightRecord[]>([]);
    const [measurements, setMeasurements] = useState<Measurement[]>([]);
    const [challengeDays, setChallengeDays] = useState<ChallengeDay[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const selected = new Date(`${selectedDate}T00:00:00`);
    const year = selected.getFullYear();
    const month = selected.getMonth() + 1;

    useEffect(() => {
        let active = true;

        async function loadReports() {
            setLoading(true);
            setError("");

            try {
                const urls = [
                    `${API}/api/meals/history?date=${selectedDate}`,
                    `${API}/api/water/history?date=${selectedDate}`,
                    `${API}/api/workouts/by-date?date=${selectedDate}`,
                    `${API}/api/workouts/monthly?year=${year}&month=${month}`,
                    `${API}/api/weight`,
                    `${API}/api/challenge`,
                    `${API}/api/measurements`
                ];

                const responses = await Promise.all(
                    urls.map(url => fetch(url, { credentials: "include" }))
                );

                if (responses.some(r => !r.ok)) {
                    throw new Error("Unable to load reports. Please check your login and backend.");
                }

                const data = await Promise.all(responses.map(r => r.json()));

                if (!active) return;

                setMeals(data[0] || []);
                setWater(data[1]);
                setWorkouts(data[2] || []);
                setMonthlyWorkouts(data[3] || []);
                setWeights(data[4] || []);
                setChallengeDays(data[5] || []);
                setMeasurements(data[6] || []);
            } catch (e) {
                if (active) {
                    setError(e instanceof Error ? e.message : "Unable to load reports.");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadReports();

        return () => { active = false; };
    }, [selectedDate, year, month]);

    const uniqueWorkouts = (items: Workout[]) => {
        const map = new Map<string, Workout>();

        items.forEach(w => {
            const key = `${w.workoutDate}-${w.workoutName}`;
            const old = map.get(key);

            if (!old) {
                map.set(key, w);
            } else {
                map.set(key, {
                    ...old,
                    completed: old.completed || w.completed,
                    duration: Math.max(old.duration, w.duration)
                });
            }
        });

        return Array.from(map.values());
    };

    const completedToday = uniqueWorkouts(workouts).filter(w => w.completed);
    const monthlyCompleted = uniqueWorkouts(monthlyWorkouts).filter(w => w.completed);
    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    const totalProtein = meals.reduce((sum, m) => sum + (m.protein || 0), 0);
    const dailyMinutes = completedToday.reduce((sum, w) => sum + (w.duration || 0), 0);
    const monthlyMinutes = monthlyCompleted.reduce((sum, w) => sum + (w.duration || 0), 0);

    const sortedWeights = [...weights].sort(
        (a, b) => a.recordDate.localeCompare(b.recordDate) || a.id - b.id
    );

    const firstWeight = sortedWeights[0];
    const latestWeight = sortedWeights[sortedWeights.length - 1];
    const weightChange = firstWeight && latestWeight
        ? latestWeight.weight - firstWeight.weight
        : 0;

    const sortedMeasurements = [...measurements].sort(
        (a, b) => a.recordDate.localeCompare(b.recordDate) || a.id - b.id
    );

    const latestMeasurement = sortedMeasurements[sortedMeasurements.length - 1];
    const previousMeasurement = sortedMeasurements.length > 1
        ? sortedMeasurements[sortedMeasurements.length - 2]
        : null;

    const completedDays = challengeDays.filter(d => d.completed).length;
    const missedDays = challengeDays.filter(
        d => d.recordDate < getToday() && !d.completed
    ).length;
    const challengeProgress = Math.min(completedDays, 100);

    const waterGlasses = water?.glasses ?? 0;
    const waterProgress = Math.min((waterGlasses / 8) * 100, 100);

    const stats = [
        { label: "Calories", value: totalCalories.toLocaleString(), unit: "kcal", icon: Flame, color: "text-orange-400" },
        { label: "Protein", value: `${totalProtein} g`, unit: "daily total", icon: Utensils, color: "text-green-400" },
        { label: "Water", value: `${waterGlasses}/8`, unit: "glasses", icon: Droplets, color: "text-blue-400" },
        { label: "Workouts", value: completedToday.length, unit: `${dailyMinutes} minutes`, icon: Dumbbell, color: "text-red-400" }
    ];

    const weightValues = sortedWeights.map(w => w.weight);
    const minWeight = weightValues.length ? Math.min(...weightValues) - 2 : 0;
    const maxWeight = weightValues.length ? Math.max(...weightValues) + 2 : 1;
    const weightRange = maxWeight - minWeight || 1;

    const points = sortedWeights.map((w, i) => {
        const x = sortedWeights.length === 1 ? 150 : 15 + (i / (sortedWeights.length - 1)) * 270;
        const y = 145 - ((w.weight - minWeight) / weightRange) * 115;
        return `${x},${y}`;
    }).join(" ");

    const measurementFields = [
        { label: "Waist", key: "waist" as const },
        { label: "Hips", key: "hips" as const },
        { label: "Chest", key: "chest" as const },
        { label: "Arms", key: "arms" as const },
        { label: "Thighs", key: "thighs" as const }
    ];

    if (loading) {
        return (
            <div className="rounded-2xl border border-gray-800 bg-[#141414] p-12 text-center text-gray-400">
                <RefreshCw className="mx-auto mb-3 animate-spin text-red-500" size={30} />
                Loading your fitness report...
            </div>
        );
    }

    return (
        <div className="space-y-6 text-white">

            <header className="rounded-3xl border border-gray-800 bg-gradient-to-r from-[#1b1b1b] to-[#301010] p-7">
                <p className="text-xs font-bold uppercase tracking-[3px] text-red-500">
                    FitLife Analytics
                </p>
                <h2 className="mt-3 text-3xl font-black md:text-4xl">
                    FITNESS <span className="text-red-500">REPORT</span>
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                    Your fitness journey, progress and achievements in one place.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <CalendarDays className="text-red-500" size={20} />
                    <input
                        type="date"
                        value={selectedDate}
                        max={getToday()}
                        onChange={e => setSelectedDate(e.target.value)}
                        className="rounded-lg border border-gray-700 bg-[#111] p-2 text-sm text-white"
                    />
                    <button
                        onClick={() => setSelectedDate(getToday())}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold hover:bg-red-700"
                    >
                        Today
                    </button>
                </div>
            </header>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                    {error}
                    <button onClick={() => setSelectedDate(getToday())} className="ml-3 underline">
                        Refresh
                    </button>
                </div>
            )}

            {!error && (
                <>
                    <div>
                        <h3 className="mb-4 text-lg font-bold">Daily Overview</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {stats.map(item => {
                                const Icon = item.icon;
                                return (
                                    <Card key={item.label}>
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm text-gray-400">{item.label}</p>
                                            <Icon className={item.color} size={23} />
                                        </div>
                                        <h3 className={`mt-4 text-3xl font-black ${item.color}`}>
                                            {item.value}
                                        </h3>
                                        <p className="mt-1 text-xs text-gray-500">{item.unit}</p>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>

                    <Card>
                        <div className="mb-5 flex items-center gap-3">
                            <TrendingUp className="text-red-500" size={25} />
                            <div>
                                <h3 className="text-xl font-bold">Weight Progress</h3>
                                <p className="text-sm text-gray-500">Your saved weight records over time</p>
                            </div>
                        </div>

                        {sortedWeights.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-[#202020] p-4">
                                        <p className="text-xs text-gray-400">Latest Weight</p>
                                        <p className="mt-2 text-2xl font-black text-red-400">{latestWeight?.weight} kg</p>
                                    </div>
                                    <div className="rounded-xl bg-[#202020] p-4">
                                        <p className="text-xs text-gray-400">Change Since First Record</p>
                                        <p className={`mt-2 text-2xl font-black ${weightChange > 0 ? "text-orange-400" : weightChange < 0 ? "text-green-400" : "text-white"}`}>
                                            {weightChange > 0 ? "+" : ""}{weightChange.toFixed(1)} kg
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 overflow-x-auto">
                                    <svg viewBox="0 0 320 175" className="w-full min-w-[280px]" role="img" aria-label="Weight progress chart">
                                        {[30, 70, 110, 150].map(y => (
                                            <line key={y} x1="10" y1={y} x2="310" y2={y} stroke="#333" strokeDasharray="4 5" />
                                        ))}
                                        {sortedWeights.length > 1 && (
                                            <polyline points={points} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinejoin="round" />
                                        )}
                                        {sortedWeights.map((w, i) => {
                                            const x = sortedWeights.length === 1 ? 150 : 15 + (i / (sortedWeights.length - 1)) * 270;
                                            const y = 145 - ((w.weight - minWeight) / weightRange) * 115;
                                            return (
                                                <g key={w.id}>
                                                    <circle cx={x} cy={y} r="5" fill="#ef4444" />
                                                    <text x={x} y={y - 10} fill="white" fontSize="9" textAnchor="middle">{w.weight}</text>
                                                </g>
                                            );
                                        })}
                                    </svg>
                                </div>

                                <div className="mt-3 space-y-2">
                                    {sortedWeights.slice(-5).reverse().map(w => (
                                        <div key={w.id} className="flex justify-between rounded-lg bg-[#202020] px-4 py-3 text-sm">
                                            <span className="text-gray-400">{w.recordDate}</span>
                                            <span className="font-bold text-white">{w.weight} kg</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-gray-500">No weight records yet. Add your weight in the Progress section.</p>
                        )}
                    </Card>

                    <Card>
                        <div className="mb-5 flex items-center gap-3">
                            <Activity className="text-red-500" size={25} />
                            <div>
                                <h3 className="text-xl font-bold">Workout Performance</h3>
                                <p className="text-sm text-gray-500">
                                    {selected.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-[#202020] p-4">
                                <p className="text-xs text-gray-400">Completed Workouts</p>
                                <p className="mt-2 text-3xl font-black text-red-400">{monthlyCompleted.length}</p>
                            </div>
                            <div className="rounded-xl bg-[#202020] p-4">
                                <p className="text-xs text-gray-400">Total Workout Minutes</p>
                                <p className="mt-2 text-3xl font-black text-orange-400">{monthlyMinutes}</p>
                            </div>
                        </div>

                        <h4 className="mb-3 mt-6 font-bold">Selected Day's Workouts</h4>
                        {workouts.length ? (
                            <div className="space-y-2">
                                {workouts.map(w => (
                                    <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#202020] p-4">
                                        <div>
                                            <p className="font-semibold">{w.workoutName}</p>
                                            <p className="mt-1 text-xs text-gray-500">{w.duration} minutes</p>
                                        </div>
                                        <span className={w.completed ? "text-green-400" : "text-yellow-400"}>
                                            {w.completed ? "✓ Completed" : "Pending"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No workouts recorded for this date.</p>
                        )}

                        <h4 className="mb-3 mt-6 font-bold">Monthly Workout History</h4>
                        {monthlyCompleted.length ? (
                            <div className="space-y-2">
                                {monthlyCompleted.map(w => (
                                    <div key={`${w.workoutDate}-${w.workoutName}`} className="flex justify-between rounded-xl bg-[#202020] p-3 text-sm">
                                        <span>{w.workoutName} <span className="text-gray-500">· {w.workoutDate}</span></span>
                                        <span className="text-red-400">{w.duration} min</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No completed workouts this month.</p>
                        )}
                    </Card>

                    <Card>
                        <div className="mb-5 flex items-center gap-3">
                            <Trophy className="text-yellow-400" size={25} />
                            <div>
                                <h3 className="text-xl font-bold">100-Day Challenge</h3>
                                <p className="text-sm text-gray-500">Your challenge progress</p>
                            </div>
                        </div>

                        {challengeDays.length ? (
                            <>
                                <div className="flex justify-between text-sm font-semibold">
                                    <span>{completedDays} of 100 days completed</span>
                                    <span className="text-red-400">{challengeProgress}%</span>
                                </div>
                                <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-800">
                                    <div className="h-full rounded-full bg-red-500 transition-all" style={{ width: `${challengeProgress}%` }} />
                                </div>
                                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {[
                                        { label: "Completed Days", value: completedDays, icon: CheckCircle2 },
                                        { label: "Missed Days", value: missedDays, icon: Clock },
                                        { label: "Days Loaded", value: challengeDays.length, icon: Target }
                                    ].map(item => {
                                        const Icon = item.icon;
                                        return (
                                            <div key={item.label} className="rounded-xl bg-[#202020] p-4">
                                                <Icon className="mb-2 text-red-400" size={20} />
                                                <p className="text-2xl font-black">{item.value}</p>
                                                <p className="text-xs text-gray-500">{item.label}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-gray-500">Join the 100-Day Challenge to see your progress.</p>
                        )}
                    </Card>

                    <Card>
                        <div className="mb-5 flex items-center gap-3">
                            <Ruler className="text-pink-400" size={25} />
                            <div>
                                <h3 className="text-xl font-bold">Body Measurement Progress</h3>
                                <p className="text-sm text-gray-500">Latest saved measurements</p>
                            </div>
                        </div>

                        {latestMeasurement ? (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                                {measurementFields.map(field => {
                                    const current = latestMeasurement[field.key];
                                    const previous = previousMeasurement?.[field.key];
                                    const change = current !== null && current !== undefined && previous !== null && previous !== undefined
                                        ? current - previous
                                        : null;

                                    return (
                                        <div key={field.key} className="rounded-xl bg-[#202020] p-4">
                                            <p className="text-sm text-gray-400">{field.label}</p>
                                            <p className="mt-2 text-xl font-black">{current ?? "—"}{current !== null ? " cm" : ""}</p>
                                            {change !== null && (
                                                <p className={`mt-1 text-xs ${change > 0 ? "text-orange-400" : change < 0 ? "text-green-400" : "text-gray-500"}`}>
                                                    {change > 0 ? "+" : ""}{change.toFixed(1)} cm
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No body measurements saved yet.</p>
                        )}
                        {latestMeasurement && (
                            <p className="mt-4 text-xs text-gray-500">Latest record: {latestMeasurement.recordDate}. Changes compare the two most recent measurement records.</p>
                        )}
                    </Card>

                    <Card>
                        <div className="mb-5 flex items-center gap-3">
                            <Droplets className="text-blue-400" size={25} />
                            <div>
                                <h3 className="text-xl font-bold">Daily Nutrition & Hydration</h3>
                                <p className="text-sm text-gray-500">Selected date: {selectedDate}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-xl bg-[#202020] p-4">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-400">Water Intake</span>
                                    <span className="font-bold text-blue-400">{waterGlasses}/8 glasses</span>
                                </div>
                                <div className="mt-3 h-3 rounded-full bg-gray-700">
                                    <div className="h-3 rounded-full bg-blue-500" style={{ width: `${waterProgress}%` }} />
                                </div>
                                <p className="mt-2 text-xs text-gray-500">{Math.round(waterProgress)}% of daily target</p>
                            </div>
                            <div className="rounded-xl bg-[#202020] p-4">
                                <p className="text-sm text-gray-400">Meals listed</p>
                                <p className="mt-2 text-2xl font-black text-orange-400">{meals.length}</p>
                                <p className="mt-1 text-xs text-gray-500">{totalCalories} kcal · {totalProtein} g protein</p>
                            </div>
                        </div>
                    </Card>

                    <p className="pb-4 text-center text-xs tracking-widest text-gray-600">
                        FITLIFE · YOUR JOURNEY · YOUR PROGRESS
                    </p>
                </>
            )}
        </div>
    );
}

export default FitnessReports;
