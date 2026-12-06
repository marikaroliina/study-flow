import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

type DashboardStats = {
    totalCourses: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
    progress: number;
};

type WeeklyStats = {
    totalMinutes: number;
    totalHours: number;
    dailyStats: {
        day: string;
        minutes: number;
    }[];
};

type StudySession = {
    id: number;
    started_at: string;
    ended_at: string | null;
    duration_minutes: number | null;
};

export default function Statistics() {
    const navigate = useNavigate();
    const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
    const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
    const [sessionHistory, setSessionHistory] = useState<StudySession[]>([]);


async function fetchDashboardStats() {
    try {
        const response = await fetch(
            "http://localhost:3000/api/dashboard",
            {
                credentials: "include",
            }
        );

        if (!response.ok) {
            throw new Error("Failed to fetch dashboard statistics");
        }

        const data: DashboardStats = await response.json();

        console.log("Dashboard statistics:", data);

        setDashboardStats(data);

    }   catch (error) {
        console.error("Error fetching dashboard statistics:", error);
    }
}

async function fetchWeeklyStats() {
    try {
        const response = await fetch(
            "http://localhost:3000/api/study-sessions/weekly",
        {
            credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch weekly statistics");
      }

      const data: WeeklyStats = await response.json();

      console.log("Weekly statistics:", data);

      setWeeklyStats(data);

    }   catch (error) {
        console.error("Error fetching weekly statistics:", error);
    }
}

async function fetchSessionHistory () {
    try {
        const response = await fetch(
           "http://localhost:3000/api/study-sessions/history",
           {
            credentials: "include",
           } 
        );

        if (!response.ok) {
            throw new Error("Failed to fetch session history");
        }

        const data: StudySession[] = await response.json();

        console.log("Session history:", data);

        setSessionHistory(data);

    }   catch(error) {
        console.error("Error fetching session history", error);
    }
}


useEffect(() => {
    fetchDashboardStats();
    fetchWeeklyStats();
    fetchSessionHistory();
}, []);

const totalSessions = sessionHistory.length;

const completedSessions = sessionHistory.filter(
    (session) => session.ended_at !== null
).length;

const totalStudyMinutes = sessionHistory.reduce(
    (sum, session) => sum + (session.duration_minutes ?? 0),0 
);

const averageSessionDuration = completedSessions > 0
    ? Math.round(totalStudyMinutes / completedSessions)
    : 0;


    return (
        <div className="min-h-screen bg-slate-100">
            <div className="flex">

                {/* Sivupalkki */}
                <aside className="w-64 min-h-screen bg-gradient-to-b from-indigo-950 to-blue-950 text-white p-6 flex flex-col">
                    <nav className="space-y-4">
                        <Link to="/" className="block hover:text-blue-300">Dashboard</Link>
                        <Link to="/courses" className="block hover:text-blue-300">My Courses</Link>
                        <Link to="/tasks" className="block hover:text-blue-300">My Tasks</Link>
                        <Link to="/study-timer" className="block hover:text-blue-300">Study Timer</Link>
                        <Link to="/statistics" className="block hover:text-blue-300">Statistics</Link>
                    </nav>

                    <div className="mt-auto pt-8">
                        <button
                            onClick={() => navigate("/login")}
                            className="flex items-center gap-3 text-white hover:text-blue-300">

                                 <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    >
                <path
                   strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                   d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                />
                </svg>
                    <span>Kirjaudu ulos</span>
                    </button>
                    </div>
                </aside>

                {/* Pääsisältö */}
                <main className="flex-1 p-8">
                    <h1 className="text-3xl font-bold mb-2">Statistics</h1>

                    <p className="text-slate-600">
                        Seuraa opiskelusi edistymistä ja tilastoja.
                    </p>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                    
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Total courses</h2>

                        <p className="text-3xl font-bold mt-2">
                            {dashboardStats?.totalCourses ?? "-"}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Total tasks</h2>

                        <p className="text-3xl font-bold mt-2">
                            {dashboardStats?.totalTasks?? "-"}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Completed tasks</h2>

                        <p className="text-3xl font-bold mt-2">
                            {dashboardStats?.completedTasks?? "-"}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Study Hours this week</h2>

                        <p className="text-3xl font-bold mt-2">
                            {weeklyStats?.totalHours ?? "-"} h
                        </p>
                    </div>

                    </div>  

                    {/* Viikottainen opiskelu aktiivisuus */}

                    <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
                        <h2 className="text-xl font-semibold mb-4">Weekly study activity</h2>
                            
                        <p className="text-slate-500 mb-4">Opiskeluaika viikon jokaiselta päivältä</p>
                            
                        <div className="border-t pt-4">
                            {weeklyStats?.dailyStats.map((day) => {
                                const maxMinutes = Math.max(
                                    1,
                                    ...weeklyStats.dailyStats.map((d) => d.minutes)
                                );

                                const width = (day.minutes / maxMinutes) * 100;

                                return (
                                    <div key={day.day} className="mb-4">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm text-slate-600">{day.day}</span>

                                            <span className="text-sm font-medium">{day.minutes} min</span>
                                        </div>

                                        <div className="w-full bg-slate-200 rounded-full h-4">
                                            <div className="bg-blue-600 h-4 rounded-full"
                                                style={{ width: `${width}%` }}
                                            />
                                            </div>
                                            </div>
                                );
                            })}
                        </div>    
                    </div> 

                    {/* Task progress */}

                <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
                    <h2 className="text-xl font-semibold mb-4"> Task progress</h2>

                    <p className="text-slate-500 mb-5"> Seuraa tehtäviesi valmistumista.</p>

                    <div className="border-t pt-4">
                        
                        <div className="flex justify-between mb-2">
                            <span>Completed tasks</span>
                            <span>{dashboardStats?.completedTasks ?? 0}</span>
                        </div>

                        <div className="flex justify-between mb-2">
                            <span>Pending tasks</span>
                            <span>{dashboardStats?.pendingTasks ?? 0}</span>
                        </div>

                        <div className="flex justify-between mb-2">
                            <span>Progress</span>
                            <span>{dashboardStats?.progress ?? 0}%</span>
                        </div>

                        <div className="w-full bg-slate-200 rounded-full h-4 mt-4">
                            <div
                                className="bg-green-600 h-4 rounded-full"
                                style={{
                                    width: `${dashboardStats?.progress ?? 0}%`
                                }}
                            />
                        </div>

                    </div>
                </div>

                {/* Study session summary */}
                <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
                    <h2 className="text-xl font-semibold mb4">Study session summary</h2>

                    <p className="text-slate-500 mb-4">Yhteenveto kaikista opiskelusessioistasi</p>

                    <div className="border-t pt-4">

                        <div className="flex justify-between mb-3">
                            <span>Total sessions</span>
                            <span>{totalSessions}</span>
                        </div>

                        <div className="flex justify-between mb-3">
                            <span>Completed sessions</span>
                            <span>{completedSessions}</span>
                        </div>

                        <div className="flex justify-between mb-3">
                            <span>Total study time</span>
                            <span>{Math.floor(totalStudyMinutes / 60)} h{" "}
                                {totalStudyMinutes % 60} min
                            </span>
                        </div>

                        <div className="flex justify-between">
                            <span>Average session duration</span>
                            <span>{averageSessionDuration} min</span>
                        </div>

                    </div>
                </div>
                </main>

            </div>
        </div>
    );
}