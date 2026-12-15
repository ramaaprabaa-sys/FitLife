
import { useEffect, useState } from "react";
import {
    TrendingUp,
    TrendingDown,
    Target,
    Weight,
    CalendarDays,
    Plus,
    RefreshCw,
} from "lucide-react";

type WeightRecord = {
    id: number;
    weight: number;
    recordDate: string;
};

const API = "http://localhost:8080/api/weight";

function getLocalDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function WeightProgress({
    currentWeight,
    targetWeight,
}: {
    currentWeight: number;
    targetWeight: number;
}) {
    const [records, setRecords] = useState<WeightRecord[]>([]);
    const [newWeight, setNewWeight] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadWeights = async () => {
        try {
            const response = await fetch(API, {
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Unable to load weight history");
            }

            const data: WeightRecord[] = await response.json();

            const sortedRecords = [...data].sort(
                (a, b) =>
                    a.recordDate.localeCompare(b.recordDate) ||
                    a.id - b.id
            );

            setRecords(sortedRecords);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadWeights();
    }, []);

    const addWeight = async () => {
        const value = Number(newWeight);

        if (!newWeight || !Number.isFinite(value) || value <= 0) {
            alert("Please enter a valid weight.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(API, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    weight: value,
                    recordDate: getLocalDate(),
                }),
            });

            if (!response.ok) {
                throw new Error("Unable to save weight");
            }

            setNewWeight("");
            await loadWeights();
            alert("Weight saved successfully!");
        } catch (error) {
            console.error(error);
            alert("Unable to save weight. Check your backend and login.");
        } finally {
            setSaving(false);
        }
    };

    const validRecords = records.filter(
        (record) =>
            Number.isFinite(record.weight) &&
            record.weight > 0
    );

    const latestWeight =
        validRecords.length > 0
            ? validRecords[validRecords.length - 1].weight
            : currentWeight;

    const startingWeight =
        validRecords.length > 0
            ? validRecords[0].weight
            : currentWeight;

    const weightChange = latestWeight - startingWeight;

    const goalDifference = Math.abs(latestWeight - targetWeight);

    const minWeight = Math.min(
        ...validRecords.map((record) => record.weight),
        currentWeight,
        targetWeight
    );

    const maxWeight = Math.max(
        ...validRecords.map((record) => record.weight),
        currentWeight,
        targetWeight
    );

    const padding = Math.max((maxWeight - minWeight) * 0.2, 2);
    const min = Math.max(0, minWeight - padding);
    const max = maxWeight + padding;
    const range = max - min || 1;

    const chartWidth = Math.max(650, validRecords.length * 110);
    const chartHeight = 300;
    const left = 55;
    const right = 25;
    const top = 25;
    const bottom = 55;
    const plotWidth = chartWidth - left - right;
    const plotHeight = chartHeight - top - bottom;

    const getX = (index: number) =>
        validRecords.length === 1
            ? left + plotWidth / 2
            : left + (index / (validRecords.length - 1)) * plotWidth;

    const getY = (weight: number) =>
        top + ((max - weight) / range) * plotHeight;

    const chartPoints = validRecords
        .map((record, index) =>
            `${getX(index)},${getY(record.weight)}`
        )
        .join(" ");

    const targetY = getY(targetWeight);

    return (
        <section className="space-y-6 rounded-3xl border border-gray-800 bg-[#101010] p-5 text-white shadow-xl md:p-7">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                        Body Transformation
                    </p>
                    <h2 className="mt-2 text-2xl font-black md:text-3xl">
                        Weight <span className="text-red-500">Progress</span>
                    </h2>
                    <p className="mt-2 text-sm text-gray-400">
                        Compare your previous weight records with your latest progress.
                    </p>
                </div>

                <div className="rounded-2xl bg-red-500/10 p-4 text-red-400">
                    <Weight size={30} />
                </div>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <p className="text-sm text-gray-400">Starting Weight</p>
                    <h3 className="mt-3 text-3xl font-black">
                        {startingWeight} <span className="text-sm text-gray-400">kg</span>
                    </h3>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <p className="text-sm text-gray-400">Latest Weight</p>
                    <h3 className="mt-3 text-3xl font-black text-red-400">
                        {latestWeight} <span className="text-sm text-gray-400">kg</span>
                    </h3>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <p className="text-sm text-gray-400">Total Weight Change</p>
                    <div className="mt-3 flex items-center gap-2">
                        {weightChange > 0 ? (
                            <TrendingUp className="text-orange-400" size={24} />
                        ) : weightChange < 0 ? (
                            <TrendingDown className="text-green-400" size={24} />
                        ) : null}

                        <h3 className="text-3xl font-black">
                            {weightChange > 0 ? "+" : ""}
                            {weightChange.toFixed(1)} kg
                        </h3>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                    <p className="text-sm text-gray-400">Target Weight</p>
                    <h3 className="mt-3 text-3xl font-black text-green-400">
                        {targetWeight} <span className="text-sm text-gray-400">kg</span>
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        {goalDifference.toFixed(1)} kg difference
                    </p>
                </div>
            </div>

            {/* Graph */}
            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-4 md:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-bold">
                            Weight Trend Analysis
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                            Historical weight comparison
                        </p>
                    </div>

                    <span className="rounded-full bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400">
                        {validRecords.length} records
                    </span>
                </div>

                {loading ? (
                    <div className="py-16 text-center text-gray-400">
                        <RefreshCw className="mx-auto mb-3 animate-spin text-red-500" size={28} />
                        Loading weight graph...
                    </div>
                ) : validRecords.length > 0 ? (
                    <>
                        <div className="overflow-x-auto">
                            <svg
                                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                                className="w-full"
                                style={{ minWidth: "500px" }}
                                role="img"
                                aria-label="Weight history graph comparing recorded weights and target weight"
                            >
                                {/* Horizontal grid lines */}
                                {[0, 1, 2, 3, 4].map((index) => {
                                    const y = top + (index / 4) * plotHeight;
                                    const value = max - (index / 4) * range;

                                    return (
                                        <g key={index}>
                                            <line
                                                x1={left}
                                                y1={y}
                                                x2={chartWidth - right}
                                                y2={y}
                                                stroke="#353535"
                                                strokeDasharray="4 5"
                                            />
                                            <text
                                                x={left - 10}
                                                y={y + 4}
                                                fill="#9ca3af"
                                                fontSize="11"
                                                textAnchor="end"
                                            >
                                                {value.toFixed(1)}
                                            </text>
                                        </g>
                                    );
                                })}

                                {/* Target weight line */}
                                <line
                                    x1={left}
                                    y1={targetY}
                                    x2={chartWidth - right}
                                    y2={targetY}
                                    stroke="#22c55e"
                                    strokeWidth="2"
                                    strokeDasharray="7 5"
                                />

                                <text
                                    x={chartWidth - right - 3}
                                    y={targetY - 8}
                                    fill="#4ade80"
                                    fontSize="11"
                                    textAnchor="end"
                                >
                                    Target: {targetWeight} kg
                                </text>

                                {/* Weight trend line */}
                                {validRecords.length > 1 && (
                                    <polyline
                                        points={chartPoints}
                                        fill="none"
                                        stroke="#ef4444"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                )}

                                {/* Data points and labels */}
                                {validRecords.map((record, index) => {
                                    const x = getX(index);
                                    const y = getY(record.weight);

                                    return (
                                        <g key={record.id}>
                                            <circle
                                                cx={x}
                                                cy={y}
                                                r="6"
                                                fill="#ef4444"
                                                stroke="#ffffff"
                                                strokeWidth="2"
                                            >
                                                <title>
                                                    {record.recordDate}: {record.weight} kg
                                                </title>
                                            </circle>

                                            <text
                                                x={x}
                                                y={y - 13}
                                                fill="white"
                                                fontSize="12"
                                                fontWeight="bold"
                                                textAnchor="middle"
                                            >
                                                {record.weight}
                                            </text>

                                            <text
                                                x={x}
                                                y={chartHeight - 25}
                                                fill="#9ca3af"
                                                fontSize="10"
                                                textAnchor="middle"
                                            >
                                                {record.recordDate.slice(5)}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-5 text-xs text-gray-400">
                            <div className="flex items-center gap-2">
                                <span className="h-1 w-6 rounded bg-red-500" />
                                Your weight
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-6 border-t-2 border-dashed border-green-400" />
                                Target weight
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="py-12 text-center">
                        <Weight className="mx-auto mb-3 text-gray-600" size={35} />
                        <p className="font-semibold text-gray-300">
                            No weight records available yet.
                        </p>
                        <p className="mt-2 text-sm text-gray-500">
                            Add your first weight record to start tracking your progress.
                        </p>
                    </div>
                )}
            </div>

            {/* Add Weight */}
            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                        <Plus size={22} />
                    </div>
                    <div>
                        <h3 className="font-bold">Record Your Weight</h3>
                        <p className="text-xs text-gray-400">
                            Add a dated entry to update your progress graph.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        type="number"
                        step="0.1"
                        min="1"
                        placeholder="Enter weight in kg"
                        value={newWeight}
                        onChange={(event) => setNewWeight(event.target.value)}
                        className="min-w-0 flex-1 rounded-xl border border-gray-700 bg-[#101010] px-4 py-3 text-white outline-none focus:border-red-500"
                    />

                    <button
                        onClick={addWeight}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                        <Plus size={18} />
                        {saving ? "Saving..." : "Save Weight"}
                    </button>
                </div>
            </div>

            {/* Previous Records */}
            <div className="rounded-2xl border border-gray-800 bg-[#191919] p-5">
                <div className="mb-4 flex items-center gap-3">
                    <CalendarDays className="text-red-400" size={22} />
                    <h3 className="text-lg font-bold">Previous Weight Records</h3>
                </div>

                {validRecords.length > 0 ? (
                    <div className="space-y-3">
                        {[...validRecords].reverse().map((record) => (
                            <div
                                key={record.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-gray-800 bg-[#101010] p-4"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500/10 p-2 text-red-400">
                                        <CalendarDays size={18} />
                                    </div>
                                    <span className="text-sm text-gray-300">
                                        {record.recordDate}
                                    </span>
                                </div>

                                <span className="font-bold text-white">
                                    {record.weight} kg
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">
                        No previous records available.
                    </p>
                )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
                <Target size={15} className="text-green-400" />
                Keep recording your weight to see your progress over time.
            </div>
        </section>
    );
}

export default WeightProgress;
