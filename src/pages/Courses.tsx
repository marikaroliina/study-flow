import {Link, useNavigate } from "react-router-dom"
import CourseCard from "../components/CourseCard";
import { useState, useEffect } from "react";

type Course = {
  id: number;
  name: string;
  description: string;
  credits?: number;
  tasks?: number;
};

export default function Courses() {
    const navigate = useNavigate();
    const [showForm, setShowForm] = useState(false);

    const [courses, setCourses] = useState<Course[]>([]);
  
    

    const [courseTitle, setCourseTitle] = useState("");
    const [courseDescription, setCourseDescription] = useState("");
    

    async function handleAddCourse() {
      await fetch(
        "http://localhost:3000/api/courses",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: courseTitle,
            description: courseDescription,
          }),
        } 
      );

      await fetchCourses();

  setCourseTitle("");
  setCourseDescription("");
  

  setShowForm(false);
}

async function fetchCourses() {
  try {
    const response = await fetch(
      "http://localhost:3000/api/courses",
      {
        credentials: "include",
      }
    );

    const data = await response.json();
    console.log("Courses from backend:", data);

    if (Array.isArray(data)){
    setCourses(data); }

  } catch (error) {
    console.error("Course fetch failed", error);
  }
}

async function handleDeleteCourse(id: number) {
  try {
    await fetch(
     `http://localhost:3000/api/courses/${id}`,
     {
      method: "DELETE",
      credentials: "include",
     } 
    );
    await fetchCourses();
  } catch (error) {
  console.error("Course deletion failed", error);
  }
}


  async function handleEditCourse(
    id: number,
    name: string,
    description: string
  ) {
    
    const newName = prompt(
      "Kurssin nimi:",
      name
    );

    if (!newName) return;

    const newDescription = prompt(
      "Kurssin kuvaus:",
      description
    );

    try {
      await fetch(
        `http://localhost:3000/api/courses/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newName,
            description: newDescription
          }),
        }
      );

      await fetchCourses();

    } catch (error) {
      console.error("Course update failed", error);
    }
  }
useEffect(() => {
  fetchCourses();
}, []);
  

    return (
       <div className="min-h-screen bg-slate-100">

        <div className="flex">

        <aside className="w-64 min-h-screen bg-gradient-to-b from-indigo-950 to-blue-950 text-white p-6 flex flex-col">

            <nav className="space-y-4">

                <Link to="/" className="block hover:text-blue-300"> Dashboard</Link>
                <Link to="/courses" className="block hover:text-blue-300"> My Courses</Link>
                <Link to="/tasks" className="block hover:text-blue-300"> Tasks</Link>
                <Link to="/study-timer" className="block hover:text-blue-300">Study Timer</Link>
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

            <div className="flex gap-3">

                <button
                    onClick={handleAddCourse}
                 className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"> Tallenna</button>

                <button onClick={() => setShowForm(false)} 
                className="bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-lg"> Peruuta</button>

                </div>
            </div>
        )}

{courses.map((course) => (
  <CourseCard
    key={course.id}
    id={course.id}
    title={course.name}
    description={course.description}
    credits={course.credits ?? 0}
    tasks={course.tasks ?? 0}
    onDelete={() => handleDeleteCourse(course.id)}
    onEdit={handleEditCourse}
  />
))}
</main>
</div>
</div>
);
}