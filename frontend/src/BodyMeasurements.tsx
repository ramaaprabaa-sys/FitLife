
import { useEffect, useState, type FormEvent } from "react";

type Measurement = {
    id: number;
    waist: number | null;
    hips: number | null;
    chest: number | null;
    arms: number | null;
    thighs: number | null;
    recordDate: string;
};

const API = "http://localhost:8080/api/measurements";

const fields = [
    { name: "waist", label: "Waist", icon: "◉" },
    { name: "hips", label: "Hips", icon: "◉" },
    { name: "chest", label: "Chest", icon: "◈" },
    { name: "arms", label: "Arms", icon: "◇" },
    { name: "thighs", label: "Thighs", icon: "◈" },
] as const;

type FieldName = typeof fields[number]["name"];

function getLocalDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function BodyMeasurements(_props: { goal?: string }) {
    const [measurements, setMeasurements] = useState<Measurement[]>([]);
    const [form, setForm] = useState({
        waist: "",
        hips: "",
        chest: "",
        arms: "",
        thighs: "",
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadMeasurements = async () => {
        try {
            const response = await fetch(API, {
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Unable to load measurements");
            }

            const data: Measurement[] = await response.json();

            const sortedData = [...data].sort(
                (a, b) =>
                    a.recordDate.localeCompare(b.recordDate) || a.id - b.id
            );

            setMeasurements(sortedData);
            setMessage("");
        } catch {
            setMessage("Unable to load measurements. Check your backend and login.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMeasurements();
    }, []);

    const handleChange = (field: string, value: string) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const values = Object.values(form);

        if (values.every((value) => value.trim() === "")) {
            setMessage("Please enter at least one measurement.");
            return;
        }

        const data = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
                key,
                value.trim() === "" ? null : Number(value),
            ])
        );

        if (
            Object.values(data).some(
                (value) =>
                    value !== null &&
                    (!Number.isFinite(value) || Number(value) <= 0)
            )
        ) {
            setMessage("Please enter valid measurements greater than zero.");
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
                    ...data,
                    recordDate: getLocalDate(),
                }),
            });

            if (!response.ok) {
                throw new Error("Save failed");
            }

            setMessage("Measurements saved successfully!");

            setForm({
                waist: "",
                hips: "",
                chest: "",
                arms: "",
                thighs: "",
            });

            await loadMeasurements();
        } catch {
            setMessage("Unable to save measurements. Check your backend and login.");
        } finally {
            setSaving(false);
        }
    };

    const latest =
        measurements.length > 0
            ? measurements[measurements.length - 1]
            : null;

    const inputStyle =
        "mt-2 w-full rounded-xl border border-gray-700 bg-[#171717] px-4 py-3 text-white outline-none transition focus:border-red-500";

    const getComparison = (field: FieldName) => {
        const records = measurements.filter(
            (item) => item[field] !== null && item[field] !== undefined
        );

        if (records.length < 2) return null;

        const previous = records[records.length - 2];
        const current = records[records.length - 1];

        const difference = Number(
            (Number(current[field]) - Number(previous[field])).toFixed(1)
        );

        return {
            previous: previous[field] as number,
            current: current[field] as number,
            difference,
            date: current.recordDate,
        };
    };

    const comparisons = fields.map((field) => ({
        ...field,
        comparison: getComparison(field.name),
    }));

    const availableComparisons = comparisons.filter(
        (item) => item.comparison !== null
    );

    const getChangeText = (difference: number) => {
        if (difference > 0) return `+${difference} cm`;
        if (difference < 0) return `${difference} cm`;
        return "No change";
    };

    return (
        <section className="mb-8 space-y-7 rounded-3xl border border-gray-800 bg-[#111111] p-5 text-white shadow-xl md:p-8">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                        Body Tracking
                    </p>
                    <h2 className="mt-2 text-2xl font-black md:text-3xl">
                        Body Measurements
                    </h2>
                    <p className="mt-2 text-sm text-gray-400">
                        Track your physical progress over time.
                    </p>
                </div>

                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-3 text-center">
                    <p className="text-xs text-gray-400">Unit</p>
                    <p className="text-xl font-bold text-red-400">CM</p>
                </div>
            </div>

            {/* Measurement Form */}
            <div className="rounded-2xl border border-gray-800 bg-[#171717] p-5">
                <h3 className="mb-5 text-lg font-bold">
                    Record Your Measurements
                </h3>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {fields.map((field) => (
                            <label
                                key={field.name}
                                className="text-sm font-semibold text-gray-300"
                            >
                                <span className="mr-2 text-red-500">
                                    {field.icon}
                                </span>
                                {field.label} (cm)

                                <input
                                    type="number"
                                    min="0.1"
                                    step="0.1"
                                    value={form[field.name]}
                                    onChange={(event) =>
                                        handleChange(field.name, event.target.value)
                                    }
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                    className={inputStyle}
                                />
                            </label>
                        ))}
                    </div>

                    <p className="mt-4 text-xs text-gray-500">
                        You can enter only the measurements you want to track.
                    </p>

                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-6 w-full rounded-xl bg-red-600 px-6 py-3.5 font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-600 sm:w-auto"
                    >
                        {saving ? "Saving..." : "Save Measurements →"}
                    </button>
                </form>

                {message && (
                    <p className={`mt-4 text-sm ${message.includes("successfully")
                            ? "text-green-400"
                            : "text-red-400"
                        }`}>
                        {message}
                    </p>
                )}
            </div>

            {/* Latest Measurements */}
            <div>
                <h3 className="mb-4 text-xl font-bold">
                    Latest Measurements
                </h3>

                {loading ? (
                    <p className="text-gray-400">Loading measurements...</p>
                ) : latest ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                        {fields.map((field) => (
                            <div
                                key={field.name}
                                className="rounded-2xl border border-gray-800 bg-[#171717] p-4 transition hover:border-red-500/40"
                            >
                                <p className="text-sm text-gray-400">
                                    {field.label}
                                </p>
                                <p className="mt-2 text-2xl font-black text-white">
                                    {latest[field.name] ?? "—"}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    {latest[field.name] !== null ? "cm" : "Not recorded"}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-700 p-8 text-center">
                        <p className="font-semibold text-gray-300">
                            No measurements recorded yet.
                        </p>
                        <p className="mt-2 text-sm text-gray-500">
                            Add your first measurements to start tracking progress.
                        </p>
                    </div>
                )}
            </div>

            {/* Automatic Comparison */}
            <div className="rounded-2xl border border-gray-800 bg-[#171717] p-5">
                <h3 className="mb-2 text-xl font-bold">
                    Measurement Comparison
                </h3>
                <p className="mb-5 text-sm text-gray-400">
                    Your latest recorded measurement compared with your previous recorded measurement.
                </p>

                {availableComparisons.length === 0 ? (
                    <p className="text-sm text-gray-400">
                        Add measurements on another date to see your changes here.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {availableComparisons.map((item) => {
                            const comparison = item.comparison!;

                            return (
                                <div
                                    key={item.name}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-[#101010] p-4"
                                >
                                    <div>
                                        <p className="font-semibold">{item.label}</p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {comparison.previous} cm → {comparison.current} cm
                                        </p>
                                    </div>

                                    <span className={`rounded-lg px-3 py-2 text-sm font-bold ${comparison.difference > 0
                                            ? "bg-blue-500/10 text-blue-400"
                                            : comparison.difference < 0
                                                ? "bg-orange-500/10 text-orange-400"
                                                : "bg-gray-700/50 text-gray-300"
                                        }`}>
                                        {getChangeText(comparison.difference)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}

                <p className="mt-4 text-xs text-gray-500">
                    An increase or decrease is not automatically good or bad. Interpret changes according to your goal and overall fitness progress.
                </p>
            </div>

            {/* Measurement History */}
            {measurements.length > 0 && (
                <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xl font-bold">
                            Measurement History
                        </h3>
                        <span className="text-xs text-gray-400">
                            {measurements.length} records
                        </span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-gray-800">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-[#1b1b1b] text-gray-400">
                                <tr>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Waist</th>
                                    <th className="p-4">Hips</th>
                                    <th className="p-4">Chest</th>
                                    <th className="p-4">Arms</th>
                                    <th className="p-4">Thighs</th>
                                </tr>
                            </thead>

                            <tbody>
                                {[...measurements].reverse().map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-gray-800 text-gray-300 transition hover:bg-[#191919]"
                                    >
                                        <td className="p-4 font-semibold text-white">
                                            {item.recordDate}
                                        </td>
                                        <td className="p-4">{item.waist ?? "—"}</td>
                                        <td className="p-4">{item.hips ?? "—"}</td>
                                        <td className="p-4">{item.chest ?? "—"}</td>
                                        <td className="p-4">{item.arms ?? "—"}</td>
                                        <td className="p-4">{item.thighs ?? "—"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <p className="text-center text-xs text-gray-500">
                FITLIFE • CONSISTENCY CREATES PROGRESS
            </p>
        </section>
    );
}

export default BodyMeasurements;
