
import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/profile";

function FoodPreference() {
    const [preference, setPreference] = useState("Vegetarian");
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetch(API_URL)
            .then((response) => {
                if (!response.ok) throw new Error("Failed to load preference");
                return response.json();
            })
            .then((data) => {
                setPreference(data.foodPreference || "Vegetarian");
            })
            .catch(() => setMessage("Unable to load food preference"));
    }, []);

    async function savePreference(value: string) {
        setPreference(value);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ foodPreference: value }),
            });

            if (!response.ok) throw new Error("Save failed");

            setMessage("Food preference saved successfully!");
        } catch {
            setMessage("Unable to save preference");
        }
    }

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-2">🥗 Food Preference</h2>
            <p className="text-gray-500 mb-4">
                Choose your preferred diet
            </p>

            <div className="flex flex-wrap gap-3">
                <button
                    onClick={() => savePreference("Vegetarian")}
                    className={`px-5 py-3 rounded-xl ${preference === "Vegetarian"
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-700"
                        }`}
                >
                    🌱 Vegetarian
                </button>

                <button
                    onClick={() => savePreference("Non-Vegetarian")}
                    className={`px-5 py-3 rounded-xl ${preference === "Non-Vegetarian"
                        ? "bg-orange-600 text-white"
                        : "bg-gray-100 text-gray-700"
                        }`}
                >
                    🍗 Non-Vegetarian
                </button>
            </div>

            <p className="text-sm text-gray-500 mt-4">{message}</p>
        </div>
    );
}

export default FoodPreference;

