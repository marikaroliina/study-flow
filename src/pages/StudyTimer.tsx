 import { Link, useNavigate } from "react-router-dom";
 import { useState, useEffect } from "react";

 export default function StudyTimer() {
    const navigate = useNavigate();
    const [activeSession, setActiveSession] = useState<any>(null);

    const [sessionHistory, setSessionHistory] = useState<any[]>([]);

    const [weeklyStats, setWeeklyStats] = useState<any>(null);

    const [seconds, setSeconds] = useState(25 * 60); // 25 minutes in seconds
    const [isRunning, setIsRunning] = useState(false);


async function fetchActiveSession() {
    try {
        const response = await fetch("http://localhost:3000/api/study-sessions/active", 
            {
                credentials: "include",
            }
        );

        if (!response.ok) {
            throw new Error("Failed to fetch active session");
        }

        const data = await response.json();

        console.log("Active session:", data);

        setActiveSession(data);
    } catch (error) {
        console.error(error);
    }
}

useEffect(() => {
    fetchActiveSession();
    fetchHistory();
    fetchWeeklyStats();
}, []);

useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
        setSeconds((prev) => {
            if (prev <= 1) {
                setIsRunning(false);

                alert("Pomodoro session completed! Take a short break.");

                return 0;
            }

            return prev - 1;
        });
    }, 1000);

    return () => clearInterval(timer);
}, [isRunning]);
        
    

async function startSession() {
    try {
        const response = await fetch("http://localhost:3000/api/study-sessions/start",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({}),
            }
        );

        if (!response.ok) {
            throw new Error("Failed to start session");
        }

        await fetchActiveSession();
        await fetchHistory();

    } catch (error) {
        console.error(error);
    }
}

async function fetchHistory() {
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

        const data = await response.json();

        console.log("Session history:", data);
        setSessionHistory(data);
    } catch (error) {
        console.error(error);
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

        const data = await response.json();

        console.log("Weekly stats:", data);
        setWeeklyStats(data);
    } catch (error) {
        console.error(error);
    }
}

async function stopSession() {
    try {
        if (!activeSession) return;
        
        const response = await fetch(
            `http://Localhost:3000/api/study-sessions/${activeSession.id}/stop`,
            {
                method: "POST",
                credentials: "include",
            }
        );

        if (!response.ok) {
            throw new Error("Failed to stop session");
        }

        await fetchActiveSession();
        await fetchHistory();
    } catch (error) {
        console.error(error);
        }
    }


const minutes = Math.floor(seconds / 60);
const remainingseconds = seconds % 60; 

    return (
 <div className="min-h-screen bg-slate-100">

    <div className="flex">
 
 
 {/* Sivupalkki */}

                <aside className="w-64 min-h-screen bg-gradient-to-b from-indigo-950 to-blue-950 text-white p-6 flex flex-col">
                    <nav className="space-y-4">
                        <Link to="/" className="block hover:text-blue-300">
                            Dashboard  
                        </Link>

                        <Link to="/courses" className="block hover:text-blue-300">
                            My Courses
                        </Link>

                        <Link to="/tasks" className="block hover:text-blue-300">
                            Tasks
                        </Link>

                         <Link to="/statistics" className="block hover:text-blue-300">
                            Statistics
                        </Link>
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

                    <h1 className="text-3xl font-bold mb-2">
                        Study Timer
                    </h1>

                    <p className="text-slate-600">
                        Seuraa opiskeluaikaasi ja opiskelusessioitasi.
                    </p>

                    <div className="bg-white rounded-xl shadow-sm p-6 mt-6">

                        <h2 className="text-xl font-semibold mb-4">
                            Pomodoro Timer
                        </h2>

                        <div className="text-5xl font-bold mb-6 text-center">
                            {minutes}:{remainingseconds.toString().padStart(2, "0")}
                        </div>

                        <div className="flex gap-2">

                            <button
                                onClick={() => setIsRunning(true)}
                                className="bg-green-600 hover:bg-green-700 texct-white px-4 py-2 rounded">
                                Start
                            </button>

                            <button
                                onClick={() => setIsRunning(false)}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded">
                                    Pause
                                </button>

                            <button 
                                onClick={() => {
                                    setIsRunning(false);
                                    setSeconds(25 * 60);
                                }}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">
                                Reset
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow p-6 mt-6">

                        <h2 className="text-xl font-bold mb-4">
                            Current session
                        </h2>

                        {activeSession ? (
                        <div>
                            <p className="text-green-600 font-medium">
                                Session in progress
                            </p>

                           <p className="text-sm text-slate-500 mt-2">
                                Started: {" "} 
                                 {new Date(activeSession.started_at).toLocaleString()}
                           </p>
                        </div>
                        ) : (
                        <p className="text-slate-600">
                            No active study session.
                        </p>
                        )}

                        {activeSession ? (
                            <button
                                onClick={stopSession}
                                className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                            >
                                Stop Session
                            </button>
                        ) : (
                        <button
                            onClick={startSession}
                            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                        >
                            Start Session
                        </button>
                        )}

                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                            <h2 className="text-xl font-semibold mb-4">
                                Study History
                            </h2>

                            {sessionHistory.length === 0 ? (
                                <p className="text-slate-600">
                                    No study sessions found.
                                </p>
                            ) : (
                            sessionHistory.map((session) => (
                                <div 
                                   key={session.id}
                                   className="border-b py-3">
                                    <p>
                                        Session #{session.id}
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        Started:{" "} 
                                        {new Date(
                                            session.started_at
                                        ).toLocaleString()}
                                    </p>

                                    {session.ended_at && (
                                        <p className="text-sm text-slate-500">
                                            Ended:{" "}
                                            {new Date(
                                                session.ended_at
                                            ).toLocaleString()}
                                        </p>
                                    )}

                                    <p className="text-sm text-slate-500">
                                        Duration:{" "}
                                        {session.duration_minutes ?? 0} min
                                    </p>
                                </div>
                            ))
                        )}
                        </div>

                                <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                                    <h2 className="text-xl font-semibold nb-4">
                                        Weekly Statistics
                                    </h2>

                                    {weeklyStats && (
                                        <>
                                        <p className="mb-4">
                                            <strong>Total study time:</strong>{" "}
                                            {weeklyStats.totalHours} h
                                            </p>
                                            
                                        {weeklyStats.dailyStats.map((day: any) => (
                                            <div
                                                key={day.day}
                                                className="flex justify-between border-b py-2">
                                                    <span>{day.day}</span>
                                                    <span>{day.minutes} min</span>
                                                </div>
                                                ))}
                                                </>
                                                )}
                        
                        </div>
                
                    </main>
                </div>
            </div>
        );
    }
 