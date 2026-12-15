
import { useState, type FormEvent } from "react";

export type LoggedInUser = {
    id: number;
    fullName: string;
    email: string;
    profileCompleted: boolean;
    message: string;
};

function AuthPage({ onLogin }: { onLogin: (user: LoggedInUser) => void }) {
    const [isSignup, setIsSignup] = useState(false);
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const endpoint = isSignup ? "signup" : "login";
            const body = isSignup
                ? { fullName, email, password }
                : { email, password };

            const response = await fetch(
                `http://localhost:8080/api/auth/${endpoint}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify(body),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Something went wrong");
            }

            if (isSignup) {
                setMessage("Account created successfully! Please log in.");
                setIsSignup(false);
                setPassword("");
            } else {
                onLogin(data as LoggedInUser);
            }
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to connect to server"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#090909] flex items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-6xl min-h-[650px] grid md:grid-cols-2 bg-[#151515] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">

                {/* Left fitness section */}
                <div className="relative hidden md:flex flex-col justify-between p-12 overflow-hidden bg-black">
                    <img
                        src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200"
                        alt="Fitness gym"
                        className="absolute inset-0 w-full h-full object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />

                    <div className="relative z-10">
                        <h1 className="text-4xl font-black text-white">
                            FIT<span className="text-red-500">LIFE.</span>
                        </h1>
                        <p className="text-gray-300 mt-2 tracking-widest text-sm">
                            YOUR FITNESS. YOUR JOURNEY.
                        </p>
                    </div>

                    <div className="relative z-10">
                        <p className="text-red-500 font-bold tracking-widest mb-4">
                            TRANSFORM YOURSELF
                        </p>
                        <h2 className="text-5xl font-extrabold text-white leading-tight">
                            BUILD YOUR
                            <br />
                            <span className="text-red-500">BEST VERSION.</span>
                        </h2>
                        <p className="text-gray-300 mt-5 max-w-sm leading-7">
                            Track your workouts, manage your nutrition and
                            take control of your fitness journey with FitLife.
                        </p>
                    </div>

                    <p className="relative z-10 text-gray-400 text-sm">
                        © 2026 FitLife. Stay strong. Stay consistent.
                    </p>
                </div>

                {/* Right login section */}
                <div className="flex items-center justify-center p-7 sm:p-12">
                    <div className="w-full max-w-md">

                        <div className="md:hidden text-center mb-8">
                            <h1 className="text-4xl font-black text-white">
                                FIT<span className="text-red-500">LIFE.</span>
                            </h1>
                        </div>

                        <p className="text-red-500 font-semibold tracking-widest text-sm mb-3">
                            WELCOME TO FITLIFE
                        </p>

                        <h2 className="text-3xl font-bold text-white">
                            {isSignup ? "Create Account" : "Welcome Back!"}
                        </h2>

                        <p className="text-gray-400 mt-2 mb-8">
                            {isSignup
                                ? "Start your fitness journey with us."
                                : "Log in to continue your fitness journey."}
                        </p>

                        <div className="grid grid-cols-2 bg-[#242424] rounded-xl p-1 mb-8">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignup(false);
                                    setMessage("");
                                }}
                                className={`rounded-lg py-3 font-semibold transition ${!isSignup
                                    ? "bg-red-600 text-white shadow-lg"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                Login
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignup(true);
                                    setMessage("");
                                }}
                                className={`rounded-lg py-3 font-semibold transition ${isSignup
                                    ? "bg-red-600 text-white shadow-lg"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                Sign Up
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {isSignup && (
                                <div>
                                    <label className="block text-gray-300 text-sm font-medium mb-2">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="Enter your full name"
                                        className="w-full rounded-xl bg-[#222] border border-white/10 p-4 text-white placeholder-gray-500 outline-none focus:border-red-500"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="w-full rounded-xl bg-[#222] border border-white/10 p-4 text-white placeholder-gray-500 outline-none focus:border-red-500"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-300 text-sm font-medium mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        minLength={isSignup ? 8 : 1}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="w-full rounded-xl bg-[#222] border border-white/10 p-4 pr-20 text-white placeholder-gray-500 outline-none focus:border-red-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-red-400 hover:text-red-300"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            {message && (
                                <p className="rounded-xl bg-[#292020] border border-red-500/30 p-3 text-sm text-red-300">
                                    {message}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-red-600 py-4 font-bold text-white hover:bg-red-700 transition shadow-lg shadow-red-600/20 disabled:opacity-50"
                            >
                                {loading
                                    ? "Please wait..."
                                    : isSignup
                                        ? "CREATE ACCOUNT"
                                        : "LOGIN TO FITLIFE"}
                            </button>
                        </form>

                        <p className="text-center text-gray-500 text-sm mt-8">
                            {isSignup
                                ? "Already have an account?"
                                : "Don't have an account?"}{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignup(!isSignup);
                                    setMessage("");
                                }}
                                className="text-red-500 font-semibold hover:text-red-400"
                            >
                                {isSignup ? "Login" : "Sign Up"}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AuthPage;
