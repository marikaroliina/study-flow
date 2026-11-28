import { Link, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react";


/* Task-tyypitys */
type Task = {
    id: number;
    title: string;
    courseName: string;
    dueDate: string;
    status: "pending" | "in_progress" | "completed";
    priority: "low" | "normal" | "high";
};

export default function Tasks() {
    const navigate = useNavigate();

    /* State */
    const [tasks, setTasks] = useState<Task[]>([]);
    const [filter, setFilter] = useState< "all" | "pending" | "completed">("all");
    const [showForm, setShowForm] = useState(false);

    /* Testidata */
    useEffect(() => {
        setTasks([
        {
            id: 1,
            title: "Harjoitustyö",
            courseName: "Tietokannat",
            dueDate: "15.12.2026",
            status: "pending",
            priority: "high",
        },
        {
            id: 2,
            title: "Projektiraportti",
            courseName: "Web-sovellukset",
            dueDate: "20.12.2026",
            status: "in_progress",
            priority: "normal",
        },
        {
            id: 3,
            title: "Lue oppimateriaali",
            courseName: "Ohjelmistotuotanto",
            dueDate: "22.12.2026",
            status: "completed",
            priority: "low",
        },
    ]);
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
                        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                            <h2 className="text-xl font-semibold mb-4">
                                Lisää tehtävä
                            </h2>

                            <input
                                type="text"
                                placeholder="Tehtävän nimi"
                                className="w-full border rounded-lg p-3 mb-4"
                            />

                            <div className="flex gap-3">
                                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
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
                                readOnly className="mt-1"></input>
                            </div>

                            <div>
                            <h3 className="font-semibold">
                                {task.title}
                            </h3>

                            <p className="text-slate-500">
                                {task.courseName}
                            </p>

                            <p className="text-sm text-slate-500">
                                Deadline: {task.dueDate}
                            </p>

                            <span className={`inline-bloxk px-3 py-1 rounded-full text-sm font-medium
                                            ${getPriorityStyle(task.priority)}`}>
                                {getPriorityLabel(task.priority)}
                            </span>
                            </div>
                        </div>
                    ))}  
                </main>
            </div> 
        </div>
    );
}

