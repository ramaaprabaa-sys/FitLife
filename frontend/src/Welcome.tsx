
import { useState } from "react";

interface WelcomeProps {
    onSelectGoal: (goal: string) => void;
}

function Welcome({ onSelectGoal }: WelcomeProps) {
    const [goal, setGoal] = useState("");

    const goals = [
        {
            name: "Gain Weight",
            description: "Build muscle and strength",
        },
        {
            name: "Lose Weight",
            description: "Improve fitness and reduce body fat",
        },
        {
            name: "Body Toning",
            description: "Build strength and body definition",
        },
    ];

    return (
        <div className="min-h-screen bg-[#f7f8fc] flex items-center justify-center p-6">
            <div className="w-full max-w-3xl rounded-3xl bg-white p-8 shadow-lg md:p-12">

                <h1 className="text-center text-4xl font-black text-violet-700">
                    Welcome to FitLife!
                </h1>

                <p className="mt-3 text-center text-gray-500">
                    Your fitness journey starts here.
                </p>

                <h2 className="mt-10 text-center text-2xl font-bold">
                    What is your fitness goal?
                </h2>

                <div className="mt-7 grid gap-4 md:grid-cols-3">
                    {goals.map((item) => (
                        <button
                            key={item.name}
                            onClick={() => setGoal(item.name)}
                            className={`rounded-2xl border-2 p-6 text-left transition ${goal === item.name
                                    ? "border-violet-600 bg-violet-50"
                                    : "border-gray-200 hover:border-violet-300"
                                }`}
                        >
                            <h3 className="text-lg font-bold">
                                {item.name}
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {item.description}
                            </p>
                        </button>
                    ))}
                </div>

                <button
                    disabled={!goal}
                    onClick={() => onSelectGoal(goal)}
                    className="mt-9 w-full rounded-xl bg-violet-600 py-4 font-bold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                    Continue →
                </button>

            </div>
        </div>
    );
}

export default Welcome;
