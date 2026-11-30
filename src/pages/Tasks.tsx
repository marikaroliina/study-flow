import { Link, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react";


/* Task-tyypitys */
type Task = {
    id: number;
    course_id: number;
    title: string;
    description: string | null;
    due_date: string | null;
    priority: string | null; 
    status: "pending" | "in_progress" | "completed";
    
};

type Course = {
    id: number;
    name: string;
};


export default function Tasks() {
    const navigate = useNavigate();

    /* State */
    const [tasks, setTasks] = useState<Task[]>([]);
    const [filter, setFilter] = useState< "all" | "pending" | "completed">("all");

    const [showForm, setShowForm] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState("");

    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState("");

    const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
    const [editingTitle, setEditingTitle] = useState("");

    const [editingDueDate, setEditingDueDate] = useState("");
    const [editingPriority, setEditingPriority] = useState("normal");

    const [newTaskDueDate, setNewTaskDueDate] = useState("");
    const [newTaskPriority, setNewTaskPriority] = useState("normal");


    async function fetchTasks() {
    try {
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

        console.log("Tasks from backend:", data);

        setTasks(data);

    } catch (error) {
        console.error("Error fetching tasks:", error);
    
     }
    }

    async function fetchCourses() {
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

            setCourses(data);
        }   catch (error) {
            console.error("Error fetching courses:", error);
        }
    }

    async function handleAddTask() {
        try {
            if (!newTaskTitle.trim()) {
                alert("Anna tehtävän nimi");
                return;
            }

            if (! selectedCourseId) {
                alert("Valitse kurssi");
                return;
            }

            const response = await fetch(
                "http://localhost:3000/api/tasks",
                {
                    method: "POST",
                    headers: {
                        "Content-type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        course_id: Number(selectedCourseId),
                        title: newTaskTitle,
                        due_date: newTaskDueDate || null,
                        priority: newTaskPriority,
                    }),
                }
            );

            if (! response.ok) {
                throw new Error("Failed to create task");
            }

            await fetchTasks();

            setNewTaskTitle("");
            setSelectedCourseId("");
            setNewTaskDueDate("");
            setNewTaskPriority("normal");
            setShowForm(false);
            
    
        }   catch (error) {
            console.error("Error creating task:", error);
        }
    }

    async function toggleTaskStatus(task: Task) {
        try {
            const response = await fetch(
                `http://localhost:3000/api/tasks/${task.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        status: task.status == "completed"
                        ? "pending"
                        : "completed",
                }),
            }
        );
            if (!response.ok) {
                throw new Error("Failed to update task");
                }

            await fetchTasks();
        }   catch (error) {
            console.error("Error updating task:", error);
        }
    }

    async function handleDeleteTask(taskId: number) {
        const confirmed = window.confirm(
            "Haluatko varmasti poistaa tehtävän?"
        );
        if (!confirmed) {
            return;
        }
        try {
            const response = await fetch(
                `http://localhost:3000/api/tasks/${taskId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Failed to delete task");
            }

            await fetchTasks();
        }   catch (error) {
            console.error("Error deleting task", error);
        }
    }

    async function handleUpdateTask(taskId: number) {
        try {
            const response = await fetch(
                 `http://localhost:3000/api/tasks/${taskId}`, 
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        title: editingTitle,
                        due_date: editingDueDate || null,
                        priority: editingPriority,
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update task");
            }

            await fetchTasks();

            setEditingTaskId(null);
            setEditingTitle("");
            setEditingDueDate("");
            setEditingPriority("normal");

        }   catch (error) {
            console.error("Error updating task:", error);
        }
    }


useEffect(() =>  {
    fetchTasks();
    fetchCourses();
}, []);

    /* Tehtävien suodatus */
const filteredTasks = tasks.filter((task) => {
    if (filter == "pending") {
        return task.status !== "completed";
    }

    if (filter == "completed") {
        return task.status === "completed";
    }

    return true;
});

function getPriorityStyle(priority: string) {
    switch(priority) {
        case "high":
            return "bg-red-100 text-red-600";
        
        case "normal":
            return "bg-yellow-100 text-yello-600";

        case "low":
            return "bg-blue-100 text-blue-700";

        default:
            return "bg-blue-100 text-blue-700";
    }
}

function getPriorityLabel(priority: string) {
    switch(priority) {
        case "high":
            return "Korkea";

        case "normal":
            return "Normaali";

        case "low":
            return "Matala";
    }
}


    return (
        <div className="min-h-screen bg-slate-100">

            {/* Sivun rakenne */}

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
                    <div className="flex justify-between items-start mb-8">

                        {/* Otsikko ja lisää tehtävä -painike */}
                        <div>
                            <h1 className="text-3xl font-bold mb-2">
                                Tehtävät 
                            </h1>

                            <p className="text-slate-600">
                                Tarkastele ja hallitse kaikkia tehtäviäsi.
                            </p>
                        </div>

                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg">
                            + Lisää tehtävä
                        </button>
                    </div>

                    {showForm && (
                        <div className="bg-white p-4 rounded-lg shadow mb-4">
                            <input
                                type="text"
                                placeholder="Tehtävän nimi"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                className="border p-2 rounded w-full mb-2" />

                            <select 
                                value={selectedCourseId}
                                onChange={(e) => setSelectedCourseId(e.target.value)}
                                className="border p-2 rounded w-full mb-2" >

                                <option value="">Valitse kurssi</option>

                                {courses.map((course) => (
                                    <option 
                                        key={course.id}
                                        value={course.id}>
                                        {course.name}
                                    </option>
                                ))}
                                </select>

                            <input 
                                type="date"
                                value={newTaskDueDate}
                                onChange={(e) => setNewTaskDueDate(e.target.value)}
                                className="border p-2 rounded w-full mb-2"/>

                            <select
                                value={newTaskPriority}
                                onChange={(e) => setNewTaskPriority(e.target.value)}
                                className="border p-2 rounded w-full mb-2">

                                    <option value="low">Matala</option>
                                    <option value="normal">Normaali</option>
                                    <option value="high">Korkea</option>
                                </select>

                            <div className="flex gap-2">
                                <button
                                    onClick={handleAddTask} 
                                    className="bg-green-600 text-white px-4 py-2 rounded">
                                    Tallenna 
                                </button>

                                <button 
                                    onClick={() => setShowForm(false)}
                                    className="bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-lg">
                                        Peruuta
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Tehtävien suodattimet */}
                    <div className="flex gap-2 mb-6">
                        <button
                        onClick={() => setFilter("all")}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                            Kaikki 
                        </button>

                         <button
                         onClick={() => setFilter("pending")}
                         className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                            Keskeneräiset
                        </button>

                         <button 
                         onClick={() => setFilter("completed")}
                         className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                            Valmiit 
                        </button>
                    </div>

                    {/* Tehtävälista ja tehtäväkortti */}
                    {filteredTasks.map((task) => (
                        <div key={task.id} className="bg-white rounded-xl shadow-sm p-4 mb-4">

                            <div className="flex items-start gap-4">

                                <input type="checkbox" checked={task.status === "completed"} 
                                    onChange={() => toggleTaskStatus(task)}
                                />
                            </div>

                            <div>

                            {editingTaskId === task.id ? (
                               <>
                               <input
                                    type="text"
                                    value={editingTitle}
                                    onChange={(e) => setEditingTitle(e.target.value)}
                                    className="border p-2 rounded w-full mb-2"/>
                                    
                                <input
                                    type="date"
                                    value={editingDueDate}
                                    onChange={(e) => setEditingDueDate(e.target.value)}
                                    className="border p-2 rounded w-full mb-2"/>
                                    
                                <select
                                    value={editingDueDate}
                                    onChange={(e) => setEditingPriority(e.target.value)}
                                    className="border p-2 rounded w-full mb-2">
                                        
                                    <option value="low">Matala</option>
                                    <option value="normal">Normaali</option>
                                    <option value="high">Korkea</option>
                                    </select>
                                    </>
                            ) : (
                                <h3 className="font-semibold">
                                    {task.title}
                                </h3>
                            )}

                            <p className="text-slate-500">
                                Kurssi: {
                                    courses.find(
                                        (course) => course.id === task.course_id
                                    )?.name ?? "Tuntematon kurssi"
                                }
                            </p>

                            <p className="text-sm text-slate-500">
                                Deadline: {task.due_date?? "-"}
                            </p>

                            <span className={`inline-bloxk px-3 py-1 rounded-full text-sm font-medium
                                            ${getPriorityStyle(task.priority ?? "low")}`}>
                                {getPriorityLabel(task.priority ?? "low")}
                            </span>

                            {editingTaskId === task.id ? (
                                <>
                                  <button
                                    onClick={() => handleUpdateTask(task.id)}
                                    className="mt-2 mr-2 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded">
                                        Tallenna 
                                    </button>

                                    <button
                                        onClick={() => {setEditingTaskId(null);
                                            setEditingTitle("");
                                        }}
                                        className="mt-2 bg-slate-400 hover:bg-slate-500 text-white px-3 py-1 rounded">
                                            Peruuta 
                                        </button>
                                    </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => {
                                            setEditingTaskId(task.id);
                                            setEditingTitle(task.title);
                                            setEditingDueDate(task.due_date ?? "");
                                            setEditingPriority(task.priority ?? "normal");
                                        }}
                                        className="mt-2 mr-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded">
                                            Muokkaa 
                                        </button>

                                        <button 
                                            onClick={() => handleDeleteTask(task.id)}
                                            className="mt-2 ml-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">
                                                Poista 
                                            </button>
                                        </>
                            )}
                            </div>
                        </div>
                    ))}  
                </main>
            </div> 
        </div>
    );
}

