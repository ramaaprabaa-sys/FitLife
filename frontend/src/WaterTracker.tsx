
import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/water";

interface WaterData {
    glasses: number;
}

function WaterTracker({
    onWaterChange,
}: {
    onWaterChange: (glasses: number) => void;
}) {
    const [glasses, setGlasses] = useState(0);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function loadWater() {
            try {
                setLoading(true);
                setMessage("");

                const response = await fetch(API_URL, {
                    method: "GET",
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error("Failed to load water");
                }

                const data: WaterData = await response.json();
                const savedGlasses = data.glasses ?? 0;

                setGlasses(savedGlasses);
                onWaterChange(savedGlasses);
            } catch {
                setMessage("Unable to load water intake. Please refresh.");
            } finally {
                setLoading(false);
            }
        }

        loadWater();
    }, [onWaterChange]);

    async function addWater() {
        if (glasses >= 8) return;

        const newGlasses = glasses + 1;

        try {
            setMessage("");

            const response = await fetch(
                `${API_URL}?glasses=${newGlasses}`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Save failed");
            }

            const data: WaterData = await response.json();

            setGlasses(data.glasses);
            onWaterChange(data.glasses);

            setMessage("Great! Your hydration progress is saved.");
        } catch {
            setMessage("Unable to save water intake. Please try again.");
        }
    }

    const percentage = Math.min((glasses / 8) * 100, 100);
    const remaining = 8 - glasses;

    const caption =
        glasses === 8
            ? "Amazing! You reached your hydration goal today."
            : glasses >= 6
                ? "Almost there! Keep your body hydrated."
                : glasses >= 3
                    ? "Good progress! Take another refreshing sip."
                    : "Start hydrating. Your body will thank you!";

    if (loading) {
        return (
            <div className="rounded-3xl border border-gray-800 bg-[#111111] p-6 text-gray-400">
                Loading water tracker...
            </div>
        );
    }

    return (
        <section className="overflow-hidden rounded-3xl border border-gray-800 bg-[#101010] text-white shadow-xl">

            {/* Water Image Banner */}
            <div className="relative h-44 overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=1000"
                    alt="Fresh clear water with refreshing water splashes"
                    className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />

                <div className="absolute inset-0 flex flex-col justify-center p-6">
                    <p className="text-xs font-bold uppercase tracking-[3px] text-blue-300">
                        Daily Wellness
                    </p>

                    <h2 className="mt-2 text-3xl font-black">
                        Water <span className="text-blue-400">Tracker</span>
                    </h2>

                    <p className="mt-2 max-w-xs text-sm text-gray-200">
                        Hydrate your body. Refresh your mind. Stay strong.
                    </p>
                </div>
            </div>

            <div className="space-y-6 p-6">

                {/* Progress */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm text-gray-400">
                            Today's hydration goal
                        </p>

                        <h3 className="mt-1 text-4xl font-black text-blue-400">
                            {Math.round(percentage)}%
                        </h3>

                        <p className="mt-1 text-sm text-gray-400">
                            {glasses} of 8 glasses completed
                        </p>
                    </div>

                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-blue-400/30 bg-blue-500/10">
                        <span className="text-3xl">💧</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div>
                    <div className="mb-2 flex justify-between text-xs text-gray-400">
                        <span>Hydration progress</span>
                        <span>{remaining} glasses remaining</span>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-gray-800">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-300 transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </div>

                {/* Water Glasses */}
                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <h3 className="mb-4 font-bold">
                        Your Water Journey
                    </h3>

                    <div className="grid grid-cols-4 gap-4 sm:grid-cols-8">
                        {Array.from({ length: 8 }, (_, index) => (
                            <div
                                key={index}
                                className="flex flex-col items-center gap-2"
                            >
                                <div
                                    className={`flex h-12 w-10 items-center justify-center rounded-b-xl rounded-t-md border transition-all ${index < glasses
                                            ? "border-blue-400 bg-blue-500/20 text-blue-300"
                                            : "border-gray-600 bg-gray-800 text-gray-600"
                                        }`}
                                >
                                    <span className="text-xl">
                                        {index < glasses ? "💧" : "○"}
                                    </span>
                                </div>

                                <span className="text-[10px] text-gray-500">
                                    {index + 1}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Add Water Button */}
                <button
                    onClick={addWater}
                    disabled={glasses >= 8}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-bold text-white shadow-lg shadow-blue-900/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {glasses >= 8
                        ? "✓ Daily Goal Completed"
                        : "+ Add One Glass of Water"}
                </button>

                {/* Motivational Caption */}
                <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
                        💙 Daily Hydration Motivation
                    </p>

                    <p className="mt-2 text-sm font-medium text-gray-200">
                        "{caption}"
                    </p>

                    <p className="mt-3 text-xs text-gray-500">
                        Small sips throughout the day can help you stay hydrated.
                    </p>
                </div>

                {message && (
                    <p className={`text-center text-sm ${message.includes("Unable")
                            ? "text-red-400"
                            : "text-green-400"
                        }`}>
                        {message}
                    </p>
                )}
            </div>
        </section>
    );
}

export default WaterTracker;
