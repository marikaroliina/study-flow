import Sidebar from "../components/sidebar";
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
    
    const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
    const [dashboardError, setDashboardError] = useState(false);

    const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
    const [weeklyError, setWeeklyError] = useState(false);

    const [sessionHistory, setSessionHistory] = useState<StudySession[]>([]);
    const [historyError, setHistoryError] = useState(false);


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


        setDashboardStats(data);

    }   catch (error) {
        console.error("Error fetching dashboard statistics:", error);
        setDashboardError(true);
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
        setWeeklyError(true);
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


        setSessionHistory(data);

    }   catch(error) {
        console.error("Error fetching session history", error);
        setHistoryError(true);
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
            <div className="flex flex-col md:flex-row min-h-screen">

                <Sidebar />

                {/* Pääsisältö */}
                <main className="flex-1 min-w-0 p-4 md:p-8">
                    <h1 className="text-3xl font-bold mb-2">Tilastot</h1>

                    <p className="text-slate-600">
                        Seuraa opiskelusi edistymistä ja tilastoja.
                    </p>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                    
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Kurssien määrä</h2>

                        <p className="text-3xl font-bold mt-2">
                            {dashboardStats?.totalCourses ?? "-"}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Tehtävien määrä</h2>

                        <p className="text-3xl font-bold mt-2">
                            {dashboardStats?.totalTasks?? "-"}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Valmiit tehtävät</h2>

                        <p className="text-3xl font-bold mt-2">
                            {dashboardStats?.completedTasks?? "-"}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-slate-500 text-sm">Opiskelutunteja tällä viikolla</h2>

                        <p className="text-3xl font-bold mt-2">
                            {weeklyStats?.totalHours ?? "-"} h
                        </p>
                    </div>

                    </div>  

                    {/* Viikottainen opiskelu aktiivisuus */}

                    <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
                        <h2 className="text-xl font-semibold mb-4">Viikoittainen opiskeluaktiivisuus</h2>
                            
                        <p className="text-slate-500 mb-4">Opiskeluaika viikon jokaiselta päivältä</p>
                        {weeklyError && (
                            <p role="alert" className="text-red-600 mb-4">
                                Viikkotilastojen lataaminen epäonnistui.
                            </p>
                        )}
                            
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
                    <h2 className="text-xl font-semibold mb-4"> Tehtävien edistyminen</h2>

                    <p className="text-slate-500 mb-5"> Seuraa tehtäviesi valmistumista.</p>
                    {dashboardError && (
                        <div 
                            role="alert"
                            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                                Tilastojen lataaminen epäonnistui. Yritä päivittää sivu.
                                </div>
                    )}

                    <div className="border-t pt-4">
                        
                        <div className="flex justify-between mb-2">
                            <span>Valmiit tehtävät</span>
                            <span>{dashboardStats?.completedTasks ?? 0}</span>
                        </div>

                        <div className="flex justify-between mb-2">
                            <span>Keskeneräiset tehtävät</span>
                            <span>{dashboardStats?.pendingTasks ?? 0}</span>
                        </div>

                        <div className="flex justify-between mb-2">
                            <span>Edistyminen</span>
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
                    <h2 className="text-xl font-semibold mb-4">Opiskelusessioiden yhteenveto</h2>

                    <p className="text-slate-500 mb-4">Yhteenveto kaikista opiskelusessioistasi</p>
                    
                    {historyError ? (
                        <p role="alert" className="text-red-600 mb-4">
                            Opiskeluhistorian lataaminen epäonnistui.
                        </p>
                    ) : (
                        <div className="border-t pt-4">
                            {/* Opiskelusessioiden yhteenveto tulee tähän */}
                        </div>
                    )}

                    <div className="border-t pt-4">

                        <div className="flex justify-between mb-3">
                            <span>Opiskelusessiot</span>
                            <span>{totalSessions}</span>
                        </div>

                        <div className="flex justify-between mb-3">
                            <span>Suoritetut sessiot</span>
                            <span>{completedSessions}</span>
                        </div>

                        <div className="flex justify-between mb-3">
                            <span>Opiskeluaika</span>
                            <span>{Math.floor(totalStudyMinutes / 60)} h{" "}
                                {totalStudyMinutes % 60} min
                            </span>
                        </div>

                        <div className="flex justify-between">
                            <span>Opiskelusession keskimääräinen kesto </span>
                            <span>{averageSessionDuration} min</span>
                        </div>

                    </div>
                </div>
                </main>

            </div>
        </div>
    );
}