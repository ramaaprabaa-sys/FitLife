
import { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Droplets,
  FileBarChart,
  Flame,
  Heart,
  Home,
  Menu,
  Search,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Utensils,
  Weight,
  X,
  History,
  Dumbbell,
  LogOut,
  Bell,
  ArrowUpRight,
} from "lucide-react";

import WaterTracker from "./WaterTracker";
import WorkoutTracker from "./WorkoutTracker";
import MealTracker from "./MealTracker";
import Welcome from "./Welcome";
import ProfileForm from "./ProfileForm";
import WeightProgress from "./WeightProgress";
import WeeklyWorkoutProgress from "./WeeklyWorkoutProgress";
import BodyMeasurements from "./BodyMeasurements";
import AuthPage, { type LoggedInUser } from "./AuthPage";
import FitnessChallenge from "./FitnessChallenge";
import FitnessReports from "./FitnessReports";
import FitnessHistory from "./FitnessHistory";
import SmartFitnessCoach from "./SmartFitnessCoach";

const API = "http://localhost:8080";

function getTodayKey() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const navigation = [
  { name: "Dashboard", icon: Home, section: "OVERVIEW" },
  { name: "Workouts", icon: Dumbbell, section: "ACTIVITY" },
  { name: "Nutrition", icon: Utensils, section: "ACTIVITY" },
  { name: "Water Tracker", icon: Droplets, section: "ACTIVITY" },
  { name: "Progress", icon: TrendingUp, section: "TRACKING" },
  { name: "Achievements", icon: Trophy, section: "TRACKING" },
  { name: "100-Day Challenge", icon: Target, section: "TRACKING" },
  { name: "Fitness Reports", icon: FileBarChart, section: "TRACKING" },
  { name: "Fitness History", icon: History, section: "TRACKING" },
  { name: "Smart Fitness Coach", icon: Sparkles, section: "TRACKING" },
];

const searchAliases: Record<string, string[]> = {
  Dashboard: ["home", "main", "overview"],
  Workouts: ["workout", "exercise", "training", "gym"],
  Nutrition: ["nutrition", "meal", "meals", "food", "calories", "protein"],
  "Water Tracker": ["water", "hydration", "drink", "glasses"],
  Progress: ["weight", "measurements", "weekly", "body measurements"],
  Achievements: ["achievement", "badges", "milestones"],
  "100-Day Challenge": ["challenge", "100 days", "daily challenge"],
  "Fitness Reports": ["reports", "report", "statistics", "stats"],
  "Fitness History": ["history", "previous records", "past records"],
  "Smart Fitness Coach": ["coach", "tips", "advice", "fitness tips"],
  Settings: ["settings", "account", "profile", "preferences"],
};

type FitnessProfile = {
  age: number;
  height: number;
  currentWeight: number;
  targetWeight: number;
  experience: string;
  goal?: string;
  foodPreference?: string;
};

function App() {
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [activePage, setActivePage] = useState("Dashboard");
  const [selectedGoal, setSelectedGoal] = useState("");
  const [profile, setProfile] = useState<FitnessProfile | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [water, setWater] = useState(0);
  const [totalCalories, setTotalCalories] = useState(0);
  const [workoutTime, setWorkoutTime] = useState(0);
  const [todayKey, setTodayKey] = useState(getTodayKey);

  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState<FitnessProfile>({
    age: 0,
    height: 0,
    currentWeight: 0,
    targetWeight: 0,
    experience: "Beginner",
    goal: "",
    foodPreference: "Vegetarian",
  });
  const [settingsMessage, setSettingsMessage] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);

  const waterTarget = 8;
  const waterPercentage = Math.min((water / waterTarget) * 100, 100);

  const allSearchPages = [
    ...navigation.map((item) => item.name),
    "Settings",
  ];

  const filteredSearchPages = allSearchPages.filter((page) => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return false;

    const aliases = searchAliases[page] || [];

    return (
      page.toLowerCase().includes(query) ||
      aliases.some((alias) => alias.toLowerCase().includes(query))
    );
  });

  function openPage(page: string) {
    setActivePage(page);
    setSearchQuery("");
    setSidebarOpen(false);
  }

  useEffect(() => {
    const interval = setInterval(() => {
      const currentDate = getTodayKey();

      setTodayKey((previousDate) => {
        if (previousDate !== currentDate) {
          setWater(0);
          setTotalCalories(0);
          setWorkoutTime(0);
          return currentDate;
        }

        return previousDate;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  async function loadSavedProfile() {
    setProfileLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch(`${API}/api/profile`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to load your saved profile.");
      }

      const data = await response.json();

      const savedProfile: FitnessProfile = {
        age: data.age,
        height: data.height,
        currentWeight: data.currentWeight,
        targetWeight: data.targetWeight,
        experience: data.experience,
        goal: data.goal,
        foodPreference: data.foodPreference || "Vegetarian",
      };

      setProfile(savedProfile);
      setSelectedGoal(data.goal || "");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to load profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }

  useEffect(() => {
    async function checkLogin() {
      try {
        const response = await fetch(`${API}/api/auth/me`, {
          credentials: "include",
        });

        if (response.ok) {
          const data: LoggedInUser = await response.json();
          setUser(data);

          if (data.profileCompleted) {
            await loadSavedProfile();
          }
        }
      } catch {
        // Backend unavailable.
      } finally {
        setAuthLoading(false);
      }
    }

    checkLogin();
  }, []);

  async function handleLogin(loggedInUser: LoggedInUser) {
    setUser(loggedInUser);
    setErrorMessage("");
    setActivePage("Dashboard");

    if (loggedInUser.profileCompleted) {
      await loadSavedProfile();
    } else {
      setProfile(null);
      setSelectedGoal("");
    }
  }

  async function handleProfileSubmit(profileData: FitnessProfile) {
    setErrorMessage("");

    try {
      const response = await fetch(`${API}/api/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          ...profileData,
          goal: selectedGoal,
          foodPreference: "Vegetarian",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save your profile.");
      }

      setProfile({
        ...profileData,
        goal: data.goal || selectedGoal,
        foodPreference: data.foodPreference || "Vegetarian",
      });

      setSelectedGoal(data.goal || selectedGoal);

      setUser((currentUser) =>
        currentUser
          ? { ...currentUser, profileCompleted: true }
          : currentUser
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save profile."
      );
    }
  }

  async function handleSettingsSave() {
    setSettingsSaving(true);
    setSettingsMessage("");

    try {
      const response = await fetch(`${API}/api/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(settingsForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update settings.");
      }

      const updatedProfile: FitnessProfile = {
        age: data.age,
        height: data.height,
        currentWeight: data.currentWeight,
        targetWeight: data.targetWeight,
        experience: data.experience,
        goal: data.goal,
        foodPreference: data.foodPreference || "Vegetarian",
      };

      setProfile(updatedProfile);
      setSelectedGoal(data.goal || "");
      setSettingsForm(updatedProfile);
      setIsEditingSettings(false);
      setSettingsMessage("Your settings have been saved successfully!");
    } catch (error) {
      setSettingsMessage(
        error instanceof Error ? error.message : "Unable to save settings."
      );
    } finally {
      setSettingsSaving(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch(`${API}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Clear local screen.
    }

    setUser(null);
    setProfile(null);
    setSelectedGoal("");
    setActivePage("Dashboard");
    setSearchQuery("");
    setErrorMessage("");
    setIsEditingSettings(false);
    setSettingsMessage("");
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101114]">
        <div className="text-center">
          <Activity className="mx-auto mb-3 text-violet-600" size={40} />
          <p className="font-semibold text-slate-300">Loading FitLife...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  if (profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101114]">
        <p className="font-semibold text-violet-600">
          Loading your fitness profile...
        </p>
      </div>
    );
  }

  if (errorMessage && user.profileCompleted && !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#101114] p-6">
        <p className="text-center text-rose-400">{errorMessage}</p>

        <button
          onClick={loadSavedProfile}
          className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white"
        >
          Try Again
        </button>

        <button
          onClick={handleLogout}
          className="text-sm font-semibold text-slate-400"
        >
          Logout
        </button>
      </div>
    );
  }

  if (!user.profileCompleted && !selectedGoal) {
    return (
      <div>
        <Welcome onSelectGoal={setSelectedGoal} />
        {errorMessage && (
          <p className="p-3 text-center text-rose-400">{errorMessage}</p>
        )}
      </div>
    );
  }

  if (!user.profileCompleted && !profile) {
    return (
      <div>
        <ProfileForm goal={selectedGoal} onSubmit={handleProfileSubmit} />
        {errorMessage && (
          <p className="p-3 text-center text-rose-400">{errorMessage}</p>
        )}
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const statCards = [
    {
      title: "Calories Suggested",
      value: totalCalories.toLocaleString(),
      unit: "kcal today",
      icon: Flame,
      progress: Math.min((totalCalories / 2000) * 100, 100),
      detail: "Daily nutrition plan",
    },
    {
      title: "Water Intake",
      value: `${water}/${waterTarget}`,
      unit: "glasses",
      icon: Droplets,
      progress: waterPercentage,
      detail: `${Math.round(waterPercentage)}% of daily target`,
    },
    {
      title: "Workout Duration",
      value: workoutTime,
      unit: "minutes",
      icon: Activity,
      progress: Math.min((workoutTime / 60) * 100, 100),
      detail: "Today's activity",
    },
    {
      title: "Target Weight",
      value: profile.targetWeight,
      unit: "kg",
      icon: Target,
      progress: 70,
      detail: `Current: ${profile.currentWeight} kg`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#101114] text-white">
      <header className="sticky top-0 z-40 flex h-[76px] items-center justify-between border-b border-[#292a30] bg-[#15161a]/95 px-5 backdrop-blur-xl md:px-8">
        <div className="flex items-center gap-3">
          <button
            className="rounded-xl p-2 text-slate-300 hover:bg-[#25262d] lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X /> : <Menu />}
          </button>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-red-950/40">
            <Activity size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              FIT<span className="text-violet-600">LIFE.</span>
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-[3px] text-slate-500">
              Performance & wellness
            </p>
          </div>
        </div>

        {/* Functional Search Bar */}
        <div className="relative hidden w-72 lg:block">
          <div className="flex items-center gap-3 rounded-xl border border-[#303139] bg-[#1c1d22] px-4 py-2.5">
            <Search size={17} className="shrink-0 text-slate-500" />

            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && filteredSearchPages.length > 0) {
                  openPage(filteredSearchPages[0]);
                }

                if (event.key === "Escape") {
                  setSearchQuery("");
                }
              }}
              placeholder="Search your fitness space..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-slate-400 hover:text-white"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#303139] bg-[#1c1d22] shadow-2xl">
              {filteredSearchPages.length > 0 ? (
                filteredSearchPages.map((page) => {
                  const item = navigation.find((nav) => nav.name === page);
                  const Icon = item?.icon || Settings;

                  return (
                    <button
                      key={page}
                      onClick={() => openPage(page)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 transition hover:bg-[#303139] hover:text-white"
                    >
                      <Icon size={17} className="text-violet-500" />
                      {page}
                      <ChevronRight size={15} className="ml-auto" />
                    </button>
                  );
                })
              ) : (
                <p className="px-4 py-4 text-sm text-slate-500">
                  No matching fitness section found.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button className="relative rounded-xl border border-[#303139] bg-[#1c1d22] p-2.5 text-slate-300 hover:text-white">
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-600" />
          </button>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold text-white">{user.fullName}</p>
            <p className="text-[11px] text-slate-500">{user.email}</p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-red-500/50 bg-[#292a30] font-bold text-white">
            {user.fullName.charAt(0).toUpperCase()}
          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            className="rounded-xl border border-[#303139] bg-[#1c1d22] p-2.5 text-slate-400 transition hover:border-red-500 hover:text-red-400"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className="flex">
        {sidebarOpen && (
          <button
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 top-[76px] z-20 bg-black/60 lg:hidden"
          />
        )}

        <aside
          className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"
            } fixed bottom-0 left-0 top-[76px] z-30 w-[255px] border-r border-[#292a30] bg-[#15161a] p-5 transition-transform lg:sticky lg:top-[76px] lg:h-[calc(100vh-76px)] lg:translate-x-0`}
        >
          <div className="mb-7 rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-950/50 to-[#1b1c21] p-4">
            <div className="mb-2 flex items-center gap-2 text-violet-500">
              <Sparkles size={16} />
              <span className="text-[10px] font-black uppercase tracking-[2px]">
                Your fitness goal
              </span>
            </div>

            <p className="text-lg font-black text-white">
              {selectedGoal || profile.goal || "Your journey"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Stay focused. Keep progressing.
            </p>
          </div>

          {["OVERVIEW", "ACTIVITY", "TRACKING"].map((section) => (
            <div key={section} className="mb-6">
              <p className="mb-3 px-3 text-[10px] font-black tracking-[2px] text-slate-600">
                {section}
              </p>

              <nav className="space-y-1">
                {navigation
                  .filter((item) => item.section === section)
                  .map((item) => {
                    const Icon = item.icon;
                    const selected = activePage === item.name;

                    return (
                      <button
                        key={item.name}
                        onClick={() => openPage(item.name)}
                        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold transition ${selected
                            ? "bg-violet-600 text-white shadow-lg shadow-red-950/30"
                            : "text-slate-400 hover:bg-[#25262d] hover:text-white"
                          }`}
                      >
                        <Icon
                          size={18}
                          className={
                            selected
                              ? "text-white"
                              : "text-slate-500 group-hover:text-red-400"
                          }
                        />

                        <span>{item.name}</span>

                        {selected && (
                          <ChevronRight className="ml-auto" size={16} />
                        )}
                      </button>
                    );
                  })}
              </nav>
            </div>
          ))}

          <div className="mt-8 rounded-2xl border border-[#303139] bg-[#1c1d22] p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/10 text-violet-500">
              <Heart size={19} />
            </div>

            <p className="text-sm font-bold text-white">Consistency wins.</p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Every workout brings you one step closer to your goal.
            </p>
          </div>

          <button
            onClick={() => openPage("Settings")}
            className={`mt-6 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${activePage === "Settings"
                ? "bg-violet-600 text-white"
                : "text-slate-500 hover:bg-[#25262d] hover:text-white"
              }`}
          >
            <Settings size={18} />
            Settings

            {activePage === "Settings" && (
              <ChevronRight className="ml-auto" size={16} />
            )}
          </button>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:p-7 xl:p-9">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[2px] text-violet-500">
                YOUR PERSONAL FITNESS SPACE
              </p>

              <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">
                {activePage === "Dashboard" ? "Dashboard" : activePage}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {activePage === "Dashboard"
                  ? "Track your performance. Build a stronger you."
                  : "Your fitness journey, all in one place."}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#303139] bg-[#1a1b20] px-4 py-3 text-xs font-semibold text-slate-300">
              <CalendarDays size={16} className="text-violet-500" />
              {today}
            </div>
          </div>

          {/* SETTINGS PAGE */}
          {activePage === "Settings" ? (
            <div className="max-w-3xl space-y-6">
              <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black text-white">
                      Account Settings
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      Manage your personal fitness information.
                    </p>
                  </div>

                  <Settings size={25} className="text-violet-500" />
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <label className="text-sm text-slate-400">Full Name</label>
                    <p className="mt-1 font-semibold text-white">
                      {user.fullName}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm text-slate-400">
                      Email Address
                    </label>
                    <p className="mt-1 font-semibold text-white">
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black text-white">
                      Fitness Profile
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      Update your fitness details whenever they change.
                    </p>
                  </div>

                  {!isEditingSettings && (
                    <button
                      onClick={() => {
                        setSettingsForm({
                          ...profile,
                          foodPreference:
                            profile.foodPreference || "Vegetarian",
                        });

                        setSettingsMessage("");
                        setIsEditingSettings(true);
                      }}
                      className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {isEditingSettings ? (
                    <>
                      {[
                        { label: "Age", field: "age", suffix: "years" },
                        { label: "Height", field: "height", suffix: "cm" },
                        {
                          label: "Current Weight",
                          field: "currentWeight",
                          suffix: "kg",
                        },
                        {
                          label: "Target Weight",
                          field: "targetWeight",
                          suffix: "kg",
                        },
                      ].map((item) => (
                        <div key={item.field}>
                          <label className="mb-2 block text-sm text-slate-400">
                            {item.label} ({item.suffix})
                          </label>

                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={
                              settingsForm[
                              item.field as keyof FitnessProfile
                              ] as number
                            }
                            onChange={(e) =>
                              setSettingsForm({
                                ...settingsForm,
                                [item.field]: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-xl border border-[#303139] bg-[#101114] p-3 text-white outline-none focus:border-violet-500"
                          />
                        </div>
                      ))}

                      <div>
                        <label className="mb-2 block text-sm text-slate-400">
                          Fitness Goal
                        </label>

                        <select
                          value={settingsForm.goal || ""}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              goal: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#303139] bg-[#101114] p-3 text-white"
                        >
                          <option value="Gain Weight">Gain Weight</option>
                          <option value="Lose Weight">Lose Weight</option>
                          <option value="Body Toning">Body Toning</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-400">
                          Experience
                        </label>

                        <select
                          value={settingsForm.experience}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              experience: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#303139] bg-[#101114] p-3 text-white"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-400">
                          Food Preference
                        </label>

                        <select
                          value={
                            settingsForm.foodPreference || "Vegetarian"
                          }
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              foodPreference: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#303139] bg-[#101114] p-3 text-white"
                        >
                          <option value="Vegetarian">Vegetarian</option>
                          <option value="Non-Vegetarian">
                            Non-Vegetarian
                          </option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      {[
                        ["Age", `${profile.age} years`],
                        ["Height", `${profile.height} cm`],
                        ["Current Weight", `${profile.currentWeight} kg`],
                        ["Target Weight", `${profile.targetWeight} kg`],
                        ["Fitness Goal", profile.goal || "Not specified"],
                        ["Experience", profile.experience],
                        [
                          "Food Preference",
                          profile.foodPreference || "Vegetarian",
                        ],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <p className="text-sm text-slate-500">{label}</p>
                          <p className="mt-1 font-bold text-white">{value}</p>
                        </div>
                      ))}
                    </>
                  )}
                </div>

                {settingsMessage && (
                  <p className="mt-5 text-sm text-emerald-400">
                    {settingsMessage}
                  </p>
                )}

                {isEditingSettings && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      onClick={handleSettingsSave}
                      disabled={settingsSaving}
                      className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {settingsSaving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={() => {
                        setIsEditingSettings(false);
                        setSettingsMessage("");
                      }}
                      className="rounded-xl border border-[#303139] px-5 py-3 text-sm font-bold text-slate-300 hover:bg-[#25262d]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleLogout}
                className="rounded-xl border border-red-500/40 px-5 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10"
              >
                <LogOut size={16} className="mr-2 inline" />
                Logout
              </button>
            </div>
          ) : activePage === "100-Day Challenge" ? (
            <FitnessChallenge />
          ) : activePage === "Fitness Reports" ? (
            <FitnessReports />
          ) : activePage === "Fitness History" ? (
            <FitnessHistory />
          ) : activePage === "Smart Fitness Coach" ? (
            <SmartFitnessCoach goal={profile.goal || selectedGoal} />
          ) : activePage === "Workouts" ? (
            <WorkoutTracker
              key={`workouts-page-${todayKey}`}
              goal={profile.goal || selectedGoal}
              experience={profile.experience}
              onWorkoutTimeChange={setWorkoutTime}
            />
          ) : activePage === "Nutrition" ? (
            <MealTracker
              key={`nutrition-page-${todayKey}`}
              goal={selectedGoal}
              onCaloriesChange={setTotalCalories}
            />
          ) : activePage === "Water Tracker" ? (
            <WaterTracker
              key={`water-page-${todayKey}`}
              onWaterChange={setWater}
            />
          ) : activePage === "Progress" ? (
            <div className="space-y-7">
              <WeightProgress
                currentWeight={Number(profile.currentWeight)}
                targetWeight={Number(profile.targetWeight)}
              />

              <WeeklyWorkoutProgress />

              <BodyMeasurements goal={profile.goal || selectedGoal} />
            </div>
          ) : activePage === "Achievements" ? (
            <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-8">
              <Trophy className="mb-4 text-violet-500" size={42} />

              <h3 className="text-2xl font-black text-white">
                Your Achievements
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Your fitness milestones and badges are waiting for you.
              </p>

              <button
                onClick={() => openPage("100-Day Challenge")}
                className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
              >
                Open 100-Day Challenge →
              </button>
            </div>
          ) : activePage === "Dashboard" ? (
            <>
              <section className="relative mb-7 min-h-[310px] overflow-hidden rounded-[24px] border border-[#343036] bg-[#191a1f]">
                <img
                  src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=85"
                  alt="Professional gym fitness training environment"
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#101114] via-[#101114]/90 to-[#101114]/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/60 to-transparent" />

                <div className="relative z-10 flex min-h-[310px] max-w-2xl flex-col justify-center p-7 md:p-10">
                  <div className="mb-5 flex w-fit items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-[10px] font-black tracking-[2px] text-red-300">
                    <Sparkles size={14} />
                    PERFORMANCE STARTS HERE
                  </div>

                  <h3 className="text-4xl font-black leading-[1.1] tracking-tight text-white md:text-5xl">
                    PUSH YOUR
                    <br />
                    <span className="text-violet-500">LIMITS.</span>
                    <br />
                    OWN YOUR PROGRESS.
                  </h3>

                  <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
                    Train with purpose, fuel your body and build healthy habits.
                    Your next milestone starts today.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      onClick={() => openPage("Workouts")}
                      className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-red-950/40 transition hover:bg-red-700"
                    >
                      START WORKOUT
                      <ArrowUpRight size={17} />
                    </button>

                    <button
                      onClick={() => openPage("Fitness Reports")}
                      className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                    >
                      VIEW PERFORMANCE
                    </button>
                  </div>
                </div>

                <div className="absolute bottom-5 right-6 hidden text-right md:block">
                  <p className="text-[10px] font-bold tracking-[3px] text-white/50">
                    FITLIFE PERFORMANCE
                  </p>

                  <p className="mt-1 text-xl font-black text-white/80">
                    STRONGER EVERY DAY.
                  </p>
                </div>
              </section>

              <div className="mb-7 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-white">
                    Today's Performance
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Your daily fitness overview
                  </p>
                </div>

                <span className="rounded-lg border border-[#303139] bg-[#191a1f] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  DAILY STATS
                </span>
              </div>

              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="group rounded-2xl border border-[#303139] bg-[#191a1f] p-5 transition duration-300 hover:-translate-y-1 hover:border-red-500/50 hover:bg-[#1e1f25]"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-400">
                          {stat.title}
                        </p>

                        <div className="rounded-xl bg-red-500/10 p-3 text-violet-500">
                          <Icon size={20} />
                        </div>
                      </div>

                      <div className="mt-5 flex items-baseline gap-2">
                        <h4 className="text-3xl font-black tracking-tight text-white">
                          {stat.value}
                        </h4>

                        <span className="text-xs text-slate-500">
                          {stat.unit}
                        </span>
                      </div>

                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#303139]">
                        <div
                          className="h-full rounded-full bg-violet-600 transition-all duration-500"
                          style={{ width: `${stat.progress}%` }}
                        />
                      </div>

                      <p className="mt-3 text-[11px] text-slate-500">
                        {stat.detail}
                      </p>
                    </div>
                  );
                })}
              </section>

              <section className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-white">
                        Training Session
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Your daily workout schedule
                      </p>
                    </div>

                    <button
                      onClick={() => openPage("Workouts")}
                      className="text-xs font-bold text-violet-500 hover:text-red-400"
                    >
                      VIEW ALL →
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-4 md:p-5">
                    <WorkoutTracker
                      key={`workouts-${todayKey}`}
                      goal={profile.goal || selectedGoal}
                      experience={profile.experience}
                      onWorkoutTimeChange={setWorkoutTime}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-4">
                    <h3 className="text-lg font-black text-white">
                      Hydration
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Keep your body hydrated
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-4 md:p-5">
                    <WaterTracker
                      key={`water-${todayKey}`}
                      onWaterChange={setWater}
                    />

                    <div className="mt-5 border-t border-[#303139] pt-4">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-slate-400">Daily target</span>

                        <span className="font-bold text-white">
                          {water}/{waterTarget} glasses
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#303139]">
                        <div
                          className="h-full rounded-full bg-violet-600 transition-all"
                          style={{ width: `${waterPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mb-8">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black text-white">
                      Nutrition & Meal Plan
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Fuel your body with the right nutrition
                    </p>
                  </div>

                  <button
                    onClick={() => openPage("Nutrition")}
                    className="text-xs font-bold text-violet-500 hover:text-red-400"
                  >
                    VIEW PLAN →
                  </button>
                </div>

                <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-4 md:p-5">
                  <MealTracker
                    key={`meals-${todayKey}`}
                    goal={selectedGoal}
                    onCaloriesChange={setTotalCalories}
                  />
                </div>
              </section>

              <section className="mb-8">
                <div className="mb-4">
                  <h3 className="text-lg font-black text-white">
                    Fitness Analytics
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Understand your progress over time
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-4 md:p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <TrendingUp className="text-violet-500" size={19} />
                      <h4 className="font-bold text-white">Weight Progress</h4>
                    </div>

                    <WeightProgress
                      currentWeight={Number(profile.currentWeight)}
                      targetWeight={Number(profile.targetWeight)}
                    />
                  </div>

                  <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-4 md:p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Activity className="text-violet-500" size={19} />

                      <h4 className="font-bold text-white">
                        Weekly Workout Activity
                      </h4>
                    </div>

                    <WeeklyWorkoutProgress />
                  </div>

                  <div className="rounded-2xl border border-[#303139] bg-[#191a1f] p-4 md:p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Weight className="text-violet-500" size={19} />

                      <h4 className="font-bold text-white">
                        Body Measurements
                      </h4>
                    </div>

                    <BodyMeasurements goal={profile.goal || selectedGoal} />
                  </div>
                </div>
              </section>

              <section className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
                <button
                  onClick={() => openPage("100-Day Challenge")}
                  className="group relative overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-br from-[#321319] to-[#191a1f] p-6 text-left transition hover:border-red-500/60"
                >
                  <div className="relative z-10">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/15 text-violet-500">
                      <Target size={23} />
                    </div>

                    <h3 className="text-xl font-black text-white">
                      100-Day Fitness Challenge
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                      Build consistency, complete daily tasks and track your
                      fitness journey.
                    </p>

                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-red-400">
                      EXPLORE CHALLENGE <ArrowUpRight size={17} />
                    </span>
                  </div>

                  <Target className="absolute -bottom-8 -right-5 h-36 w-36 text-red-500/10 transition group-hover:scale-110" />
                </button>

                <button
                  onClick={() => openPage("Fitness Reports")}
                  className="group relative overflow-hidden rounded-2xl border border-[#303139] bg-[#191a1f] p-6 text-left transition hover:border-red-500/50"
                >
                  <div className="relative z-10">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-violet-500">
                      <FileBarChart size={23} />
                    </div>

                    <h3 className="text-xl font-black text-white">
                      Performance Reports
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                      Review your workout activity, challenge progress and
                      fitness statistics.
                    </p>

                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-red-400">
                      VIEW REPORTS <ArrowUpRight size={17} />
                    </span>
                  </div>

                  <TrendingUp className="absolute -bottom-8 -right-5 h-36 w-36 text-red-500/10 transition group-hover:scale-110" />
                </button>
              </section>

              <footer className="mt-12 border-t border-[#292a30] py-8 text-center">
                <div className="mb-3 flex items-center justify-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white">
                    <Activity size={18} />
                  </div>

                  <span className="text-lg font-black text-white">
                    FIT<span className="text-violet-500">LIFE.</span>
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  Stronger every day. Healthier every way.
                </p>

                <p className="mt-3 text-[10px] text-slate-600">
                  © 2026 FitLife. All rights reserved.
                </p>
              </footer>
            </>
          ) : null}
        </main>
      </div>
    </div>
  );
}

export default App;
