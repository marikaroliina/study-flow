import {Link, useNavigate } from "react-router-dom"
import CourseCard from "../components/CourseCard";
import { useState } from "react";

export default function Courses() {
    const navigate = useNavigate();
    const [showForm, setShowForm] = useState(false);

    const [courses, setCourses] = useState([
  {
    id: 1,
    title: "Tietokannat",
    description: "Relaatiotietokannat ja SQL",
    credits: 5,
    tasks: 3,
  },
  {
    id: 2,
    title: "Web-sovellukset",
    description: "Full-stack sovelluskehitys",
    credits: 5,
    tasks: 2,
  },
  {
    id: 3,
    title: "Ohjelmistotuotanto",
    description: "Projektityöskentely ja ohjelmistokehitys",
    credits: 5,
    tasks: 1,
  },
]);
    const [courseTitle, setCourseTitle] = useState("");
    const [courseDescription, setCourseDescription] = useState("");
    const [courseCredits, setCourseCredits] = useState("");

    function handleAddCourse() {
  const newCourse = {
    id: Date.now(),
    title: courseTitle,
    description: courseDescription,
    credits: Number(courseCredits),
    tasks: 0,
  };

  setCourses([
    ...courses,
    newCourse,
  ]);

  setCourseTitle("");
  setCourseDescription("");
  setCourseCredits("");

  setShowForm(false);
}

    return (
       <div className="min-h-screen bg-slate-100">

        <div className="flex">

        <aside className="w-64 min-h-screen bg-gradient-to-b from-indigo-950 to-blue-950 text-white p-6 flex flex-col">

            <nav className="space-y-4">

                <Link to="/" className="block hover:text-blue-300"> Dashboard</Link>
                <Link to="/courses" className="block hover:text-blue-300"> My Courses</Link>
                <Link to="/tasks" className="block hover:text-blue-300"> Tasks</Link>
                <Link to="/statistics" className="block hover:text-blue-300"> Statistics</Link>
                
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

        

    <div>
      <h1 className="text-3xl font-bold mb-2">
        Omat opintojaksot
      </h1>

      <p className="text-slate-600">
        Hallitse opintojaksojasi ja niiden tehtäviä.
      </p>
     </div>

        {/*Opintojakson lisäyspainike*/}
    <button
        onClick={() => setShowForm(true)}
      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
    >
      + Lisää opintojakso
    </button>

    </div>

        {showForm && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

            <h2 className="text-xl font-semibold mb-4">
                Lisää opintojakso
            </h2>

            <input 
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Opintojakson nimi"
                className="w-full border rounded-lg p-3 mb-4"
            />

            <textarea
                value={courseDescription}
                onChange={(e) => setCourseDescription(e.target.value)}
                placeholder="Kuvaus"
                className="w-full border rounded-lg p-3 mb-4"
            />

            <input
                type="number"
                value={courseCredits}
                onChange={(e) => setCourseCredits(e.target.value)}
                placeholder="Opintopisteet"
                className="w-full border rounded-lg p-3 mb-4"
            />

            <div className="flex gap-3">

                <button
                    onClick={handleAddCourse}
                 className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"> Tallenna</button>

                <button onClick={() => setShowForm(false)} 
                className="bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-lg"> Peruuta</button>

                </div>
            </div>
        )}

    
       {/* Kurssit haetaan tällä hetkellä paikallisesta React-statesta.

    Viikolla 4 korvataan backendistä haettavalla datalla:

    GET /courses
    POST /courses
    PUT /courses/:id
    DELETE /courses/:id

    Tällöin courses-state päivitetään API:n palauttamalla datalla.
*/}

{courses.map((course) => (
  <CourseCard
    key={course.id}
    title={course.title}
    description={course.description}
    credits={course.credits}
    tasks={course.tasks}
  />
))}
</main>
</div>
</div>
);
}

