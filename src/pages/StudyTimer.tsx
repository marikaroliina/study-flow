 import Sidebar from "../components/sidebar";
 import { useState, useEffect } from "react";

 type StudySession = {
    id: number,
    started_at: string;
    ended_at: string | null;
    duration_minutes: number | null;
 };

 type WeeklyStats = {
    totalHours:  number;
    dailyStats: {
        day: string;
        minutes: number;
    }[];
 };

 export default function StudyTimer() {
    
    const [activeSession, setActiveSession] = useState<StudySession | null>(null);

    const [sessionHistory, setSessionHistory] = useState<StudySession[]>([]);

    const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);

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

                alert("Pomodoro-ajastin päättyi! Pidä pieni tauko.");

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
        
        setSeconds(25 * 60);
        setIsRunning(true);

    } catch (error) {
        console.error("Opiskelusession aloittaminen epäonnistui:",error);
        alert("Opiskelusession aloittaminen epäonnistui. Yritä uudelleen.");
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
        await fetchWeeklyStats();

        // Pysäytetään pomodoro ja palautetaan alkuaikaan.
        setIsRunning(false);
        setSeconds(25 * 60);

    } catch (error) {
        console.error("Opiskelusession lopettaminen epäonnistui:",error);
        alert("Opiskelusession lopettaminen epäonnistui. Yritä uudelleen.");
        }
    }


const minutes = Math.floor(seconds / 60);
const remainingseconds = seconds % 60; 

    return (
 <div className="min-h-screen bg-slate-100">

    <div className="flex flex-col md:flex-row min-h-screen">
 
 
        <Sidebar />

                 {/* Pääsisältö */}

                 <main className="flex-1 min-w-0 p-4 md:p-8">

                    <h1 className="text-3xl font-bold mb-2">
                        Opiskeluajastin
                    </h1>

                    <p className="text-slate-600">
                        Seuraa opiskeluaikaasi ja opiskelusessioitasi.
                    </p>

                    <div className="bg-white rounded-xl shadow-sm p-6 mt-6">

                        <h2 className="text-xl font-semibold mb-4">
                            Pomodoro-ajastin
                        </h2>

                        <div className="text-5xl font-bold mb-6 text-center">
                            {minutes}:{remainingseconds.toString().padStart(2, "0")}
                        </div>

                        <div className="flex gap-2">

                            <button
                                onClick={() => setIsRunning(true)}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">
                                Aloita
                            </button>

                            <button
                                onClick={() => setIsRunning(false)}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded">
                                    Pysäytä
                                </button>

                            <button 
                                onClick={() => {
                                    setIsRunning(false);
                                    setSeconds(25 * 60);
                                }}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">
                                Nollaa
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow p-6 mt-6">

                        <h2 className="text-xl font-bold mb-4">
                            Aktiivinen opiskelusessio
                        </h2>

                        {activeSession ? (
                        <div>
                            <p className="text-green-600 font-medium">
                                Opiskelusessio käynnissä
                            </p>

                           <p className="text-sm text-slate-500 mt-2">
                                Aloitettu: {" "} 
                                 {new Date(activeSession.started_at).toLocaleString()}
                           </p>
                        </div>
                        ) : (
                        <p className="text-slate-600">
                            Ei aktiivista opiskelusessioita
                        </p>
                        )}

                        {activeSession ? (
                            <button
                                onClick={stopSession}
                                className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                            >
                                Lopeta opiskelusessio
                            </button>
                        ) : (
                        <button
                            onClick={startSession}
                            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                        >
                            Aloita Opiskelusessio
                        </button>
                        )}

                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                            <h2 className="text-xl font-semibold mb-4">
                                Opiskeluhistoria
                            </h2>

                            {sessionHistory.length === 0 ? (
                                <p className="text-slate-600">
                                    Ei aiempaa opiskelusessiota
                                </p>
                            ) : (
                            sessionHistory.map((session) => (
                                <div 
                                   key={session.id}
                                   className="border-b py-3">
                                    <p>
                                        Opiskelusessio #{session.id}
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        Aloitettu:{" "} 
                                        {new Date(
                                            session.started_at
                                        ).toLocaleString()}
                                    </p>

                                    {session.ended_at && (
                                        <p className="text-sm text-slate-500">
                                            Lopetettu:{" "}
                                            {new Date(
                                                session.ended_at
                                            ).toLocaleString()}
                                        </p>
                                    )}

                                    <p className="text-sm text-slate-500">
                                        Kesto:{" "}
                                        {session.duration_minutes ?? 0} min
                                    </p>
                                </div>
                            ))
                        )}
                        </div>

                                <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                                    <h2 className="text-xl font-semibold mb-4">
                                        Viikkotilastot
                                    </h2>

                                    {weeklyStats && (
                                        <>
                                        <p className="mb-4">
                                            <strong>Opiskeluaika:</strong>{" "}
                                            {weeklyStats.totalHours} h
                                            </p>
                                            
                                        {weeklyStats.dailyStats.map((day) => (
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
 