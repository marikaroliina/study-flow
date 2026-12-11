import { Link  } from "react-router-dom";
import { useState, useEffect } from "react";
import Sidebar from "../components/sidebar";

type Task = {
  id: number;
  title: string;
  due_date: string | null;
  status: string;
  priority: string | null;
}

export default function Dashboard() {


  const  [courseCount, setCourseCount] = useState<number | null>(null);
  const [courseError, setCourseError] = useState(false);

  const [taskCount, setTaskCount] = useState<number | null>(null);
  const [taskError, setTaskError] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [studyHours, setStudyHours] = useState<number | null>(null);
  const [studyError, setStudyError] = useState(false);


  // Haetaan käyttäjän opintojaksojen määrä backendistä.
  useEffect(() => {

    async function fetchCourseCount() {
      try {

        const response = await fetch(
          "http://localhost:3000/api/courses",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch courses");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid courses response");
        }

        setCourseCount(data.length);
      } catch (error) {

        console.error("Dashboard course fetch failed:", error);
        setCourseError(true);
      }
    }

    fetchCourseCount();
  }, []);


  // Haetaan tehtävät ja lasketaan keskeneräisten määrä
  useEffect(() => {

    async function fetchTaskCount() {
      try{
        const response = await fetch(
           "http://localhost:3000/api/tasks",
           {
            credentials: "include",
           }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();
        
        if (!Array.isArray(data)) {
          throw new Error("Invalid tasks response");
        }

        const unfinishedTasks = data.filter(
          (task: { status: string}) => 
            task.status?.trim().toLowerCase() !== "completed"
        );

      
        setTaskCount(unfinishedTasks.length);

        setTasks(data);


      } catch (error) {

        console.error("Dashboard task fetch failed:", error);
        setTaskError(true);

      }
    }
    fetchTaskCount();
  }, []);



  // Haetaan kuluvan viikon opiskeluaika backendistä.
  useEffect(() => {
    
    async function fetchStudyHours() {
      try {

        const response = await fetch(
          "http://localhost:3000/api/study-sessions/weekly",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch study hours");
        }

        const data = await response.json();
        const hours = Number(data.totalHours);

        if (!Number.isFinite(hours) || hours < 0) {
          throw new Error("Invalid study hours response");
        }

        setStudyHours(hours);
      } catch (error) {

        console.error("Dashboard study hours fetch failed", error);
        setStudyError(true);

      }
    }

    fetchStudyHours();
  }, []);

  // Päivämäärän muodostaminen paikallisessa aikavyöhykkeessä

  function getLocalDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() +1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  const today = getLocalDate(new Date());

  // Valitaan viisi aikaisinta keskeneräisen tehtävän palautuspäivää.

  const upcomingDeadlines = tasks
    .filter((task) => {
      const isCompleted = 
      task.status?.trim().toLowerCase() === "completed";

      return !isCompleted && Boolean(task.due_date);
    })
    .sort((a, b) =>
      (a.due_date ?? "").localeCompare(b.due_date ?? "")
  )
    .slice(0, 5);

  // Dashboardilla näytettävät keskeneräiset tehtävät

  const dashboardTasks = tasks
    .filter(
      (task) =>
        task.status?.trim().toLowerCase() !== "completed"
    )
     .slice(0, 5);


  async function completeTask(taskId: number) {
    try {
      const response = await fetch(
        `http://localhost:3000/api/tasks/${taskId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            status: "completed",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to complete task");
      }

      // Päivitetään tehtävät vasta onnistuneen tallennuksen jälkeen.

      setTasks((previousTask) =>
        previousTask.map((task) =>
          task.id === taskId
          ? { ...task, status: "completed"}
          : task
        )
      );

      // Päivitetään keskeneräisten tehtävien määrä

      setTaskCount((previousCount) =>
        previousCount === null
        ? null
        : Math.max(0, previousCount - 1)
      );

    } catch (error) {
      console.error("Failed to complete task:", error);
      alert("Tehtävän merkitseminen valmiiksi epäonnistui.");
    }
  }

  return (
   
    <div className="min-h-screen bg-slate-100">

      
      <header className="bg-white shadow-sm p-6">
        <div className="flex justify-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Study Flow
          </h1>
        </div>
      </header>
            

      
      <div className="flex flex-col md:flex-row min-h-screen">

        
        <Sidebar />

        
        <main className="flex-1 min-w-0 p-4 md:p-8">

          
          <div className="text-center">
            <h2 className="text-3xl font-semibold mb-10">
              Tervetuloa Study Flow'hun!
            </h2>
          </div>

          {/* Tilastokortit*/}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            
            <div className="bg-white border-l-8 border-blue-700 rounded-xl shadow-sm p-6">

              
              <h2 className="text-xl font-semibold">
                Opintojaksot
              </h2>

             
              <p className="text-4xl font-bold mt-4">
                {courseError
                ? "Virhe"
                : courseCount === null
                ? "Ladataan..."
                : courseCount}
              </p>
            </div>

            {/* Keskeneräiset tehtävät */}
            <div className="bg-white border-l-8 border-emerald-700 rounded-xl shadow-sm p-6">

              
              <h2 className="text-xl font-semibold">
                Keskeneräiset tehtävät
              </h2>

          
              <p className="text-4xl font-bold mt-4">
                {taskError
                ? "Virhe"
                : taskCount === null
                 ? "Ladataan..."
                  : taskCount}
              </p>
            </div>

            
            <div className="bg-white border-l-8 border-amber-600 rounded-xl shadow-sm p-6">

              <h2 className="text-xl font-semibold">
                Opiskeluaika
              </h2>

              <p className="text-4xl font-bold mt-4">
                {studyError
                 ? "Virhe"
                : studyHours === null
                  ? "Ladataan..."
                  : `${studyHours.toLocaleString("fi-FI")} h`}
              </p>
            </div>
            </div>

           
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

              {/* Palautuspäivät */}
              <div className="bg-white border-l-8 border-yellow-400 rounded-xl shadow-sm p-6 min-h-[320px]">

                
                <h2 className="text-xl font-semibold mb-4">
                  Palautuspäivät
                </h2>

                {taskError ? (
                  
                <p className="text-red-600">
                  Palautuspäivien lataaminen epäonnistui
                </p>

                ) : taskCount === null ? (

                  <p className="text-slate-500">
                    Ladataan palautuspäiviä...
                  </p>

                ) : upcomingDeadlines.length === 0 ? (

                  <p className="text-slate-500 italic">
                    Ei tulevia palautuspäiviä.
                  </p>
                ) : (

                  <div className="space-y-3">

                    {upcomingDeadlines.map((task) => {

                      const dueDate = task.due_date!;

                      const isOverdue = dueDate < today;
                      const isToday = dueDate === today;

                      let statusText = "Tulossa";
                      let statusColor = "bg-blue-100 text-blue-700";

                      if (isOverdue) {
                        statusText = "Myöhässä";
                        statusColor = "bg-red-100 text-red-700";
                      } else if (isToday) {
                        statusText = "Tänään";
                        statusColor = "bg-yellow-100 text-yellow-700";
                      }

                      return (

                        <div 
                            key={task.id}
                            className="flex justify-between items-center gap-3 border-b pb-3">

                              <div className="min-w-0">

                                <p className="font-medium text-slate-800 break-words">
                                  {task.title}
                                </p>

                                <p className="text-sm text-slate-500">
                                  {new Date(
                                    `${dueDate}T00:00:00`
                                  ).toLocaleDateString("fi-FI")}
                                </p>

                                </div>

                                <span className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${statusColor}`}>
                                  {statusText}
                                </span>

                                </div>
                            );
                    })}
                  </div>
                )}
              </div>

          
              <div className="bg-white border-l-8 border-red-600 rounded-xl shadow-sm p-6 min-h-[320px]">

                <h2 className="text-xl font-semibold mb-4">
                 Tehtävät
                </h2>

                {taskError ? (
                  
                <p className="text-red-600">
                  Tehtävien lataaminen epäonnistui.
                </p>
                
              ) : taskCount === null ? (

                <p className="text-slate-500">
                  Ladataan tehtäviä... 
                </p>

              ) : dashboardTasks.length === 0 ? (

                <p className="text-slate-500 italic">
                  Ei keskeneräisiä tehtäviä!
                </p>

              ) : (

                <div className="space-y-4">

                  {dashboardTasks.map((task) => {

                    let priorityColor = "bg-yellow-100 text-yellow-700";
                    let priorityLabel = "Normaali";

                    if (task.priority === "high") {
                      priorityColor = "bg-red-100 text-red-700";
                      priorityLabel = "Korkea";
                    } else if (task.priority === "low") {
                      priorityColor = "bg-blue-100 text-blue-700";
                      priorityLabel = "Matala";
                    }

                    return (

                      <div 
                          key={task.id}
                          className="flex items-center justify-between gap-3 border-b pb-3">

                      <div className="flex items-center gap-3 min-w-0">

                        <input
                            type="checkbox"
                            aria-label={`Merkitse tehtävä ${task.title} Valmiiksi`}
                            onChange={() => completeTask(task.id)}
                            className="w-5 h-5 cursor-pointer"
                         />

                          <span className="font-medium text-slate-800 break-words">
                            {task.title}
                          </span>

                        </div>

                        <span 
                          className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full
                                        ${priorityColor}`} >
                                          {priorityLabel}
                                        </span>

                        </div>    
                    );
                  })}

                  </div>
              )}

              <Link
                  to="/tasks"
                  className="inline-block mt-6 text-blue-600 hover:text-blue-800 font-medium">
                    Näytä kaikki tehtävät →
                  </Link>

                </div>

            </div>
          
        </main>
      </div>
    </div>
  );
}