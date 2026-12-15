
import { useState, type FormEvent } from "react";

interface ProfileFormProps {
    goal: string;
    onSubmit: (profile: {
        age: number;
        height: number;
        currentWeight: number;
        targetWeight: number;
        experience: string;
    }) => void | Promise<void>;
}

function ProfileForm({ goal, onSubmit }: ProfileFormProps) {
    const [age, setAge] = useState("");
    const [height, setHeight] = useState("");
    const [currentWeight, setCurrentWeight] = useState("");
    const [targetWeight, setTargetWeight] = useState("");
    const [experience, setExperience] = useState("Beginner");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (
            Number(age) <= 0 ||
            Number(height) <= 0 ||
            Number(currentWeight) <= 0 ||
            Number(targetWeight) <= 0
        ) {
            return;
        }

        setLoading(true);

        try {
            await onSubmit({
                age: Number(age),
                height: Number(height),
                currentWeight: Number(currentWeight),
                targetWeight: Number(targetWeight),
                experience,
            });
        } finally {
            setLoading(false);
        }
    }

    const inputStyle =
        "mt-2 w-full rounded-xl border border-gray-700 bg-[#171717] px-4 py-3.5 text-white outline-none transition focus:border-red-500 focus:ring-1 focus:ring-red-500";

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#090909] p-5 text-white">
            <div className="w-full max-w-3xl rounded-3xl border border-gray-800 bg-[#111111] p-6 shadow-2xl md:p-10">

                <div className="mb-8 text-center">
                    <div className="mb-4 inline-block rounded-full border border-red-500/30 bg-red-500/10 px-5 py-2 text-sm font-semibold text-red-400">
                        YOUR FITNESS JOURNEY STARTS HERE
                    </div>

                    <h1 className="text-3xl font-black tracking-tight md:text-4xl">
                        Complete Your <span className="text-red-500">Profile</span>
                    </h1>

                    <p className="mt-3 text-sm text-gray-400">
                        Tell us about yourself to create your personalized fitness plan.
                    </p>
                </div>

                <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                        Your selected fitness goal
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-red-400">
                        {goal}
                    </h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <h3 className="mb-5 text-lg font-bold">
                        Personal Information
                    </h3>

                    <div className="grid gap-6 md:grid-cols-2">
                        <label className="text-sm font-semibold text-gray-300">
                            Age (years)
                            <input
                                type="number"
                                min="1"
                                max="120"
                                required
                                value={age}
                                onChange={(e) => setAge(e.target.value)}
                                placeholder="Enter your age"
                                className={inputStyle}
                            />
                        </label>

                        <label className="text-sm font-semibold text-gray-300">
                            Height (cm)
                            <input
                                type="number"
                                min="1"
                                max="300"
                                required
                                value={height}
                                onChange={(e) => setHeight(e.target.value)}
                                placeholder="Enter your height"
                                className={inputStyle}
                            />
                        </label>

                        <label className="text-sm font-semibold text-gray-300">
                            Current Weight (kg)
                            <input
                                type="number"
                                min="1"
                                max="500"
                                step="0.1"
                                required
                                value={currentWeight}
                                onChange={(e) => setCurrentWeight(e.target.value)}
                                placeholder="Current weight"
                                className={inputStyle}
                            />
                        </label>

                        <label className="text-sm font-semibold text-gray-300">
                            Target Weight (kg)
                            <input
                                type="number"
                                min="1"
                                max="500"
                                step="0.1"
                                required
                                value={targetWeight}
                                onChange={(e) => setTargetWeight(e.target.value)}
                                placeholder="Target weight"
                                className={inputStyle}
                            />
                        </label>

                        <label className="text-sm font-semibold text-gray-300 md:col-span-2">
                            Fitness Experience
                            <select
                                value={experience}
                                onChange={(e) => setExperience(e.target.value)}
                                className={inputStyle}
                            >
                                <option className="bg-[#171717]">Beginner</option>
                                <option className="bg-[#171717]">Intermediate</option>
                                <option className="bg-[#171717]">Advanced</option>
                            </select>
                        </label>
                    </div>

                    <div className="mt-8 rounded-xl border border-gray-800 bg-[#171717] p-4">
                        <p className="text-sm font-bold text-white">
                            Your personalized plan
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                            Your fitness plan will be created using your selected goal,
                            body details and experience level.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !age ||
                            !height ||
                            !currentWeight ||
                            !targetWeight
                        }
                        className="mt-7 w-full rounded-xl bg-red-600 py-4 font-bold text-white shadow-lg shadow-red-900/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-700"
                    >
                        {loading
                            ? "Saving your profile..."
                            : "Create My Fitness Plan →"}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-gray-500">
                    FITLIFE • BUILD YOUR STRENGTH • REACH YOUR GOALS
                </p>
            </div>
        </div>
    );
}

export default ProfileForm;
