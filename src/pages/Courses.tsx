import Sidebar from "../components/sidebar";
import CourseCard from "../components/CourseCard";
import { useState, useEffect } from "react";

type Course = {
  id: number;
  name: string;
  description: string;
};

type Task = {
  id: number;
  course_id: number;
}

export default function Courses() {
    
    const [showForm, setShowForm] = useState(false);

    const [courses, setCourses] = useState<Course[]>([]);
  
    

    const [courseTitle, setCourseTitle] = useState("");
    const [courseDescription, setCourseDescription] = useState("");

    const [tasks, setTasks] = useState<Task[]>([]);

    
    // Lisätään uusi opintojakso
    async function handleAddCourse() {
      if (!courseTitle.trim()) {
        alert("Anna opintojakson nimi.");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:3000/api/courses",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: courseTitle.trim(),
              description: courseDescription.trim(),
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Opintojakson lisääminen epäonnistui.");
        }

        await fetchCourses();

        setCourseTitle("");
        setCourseDescription("");
        setShowForm(false);

      } catch (error) {
        console.error("Course creation failed", error);
        alert("Opintojakson lisääminen epäonnistui. Yritä uudelleen.");
      }
    }


    // Haetaan käyttäjän opintojaksot backendistä
async function fetchCourses() {
  try {
    const response = await fetch(
      "http://localhost:3000/api/courses",
      {
        credentials: "include",
      }
    );

    const data = await response.json();
    

    if (Array.isArray(data)){
    setCourses(data); }

  } catch (error) {
    console.error("Course fetch failed", error);
  }
}

// Haetaan käyttäjän tehtävät backendistä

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

    if (!Array.isArray(data)) {
      throw new Error("Invalid tasks response");
    }

    setTasks(data);

  } catch (error) {
    console.error("Course tasks fetch failed:", error);
  }
}


// Poistetaan opintojakso
async function handleDeleteCourse(id: number) {
  const confirmed = window.confirm(
    "Haluatko varmasti poistaa tämän opintojakson?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `http://localhost:3000/api/courses/${id}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    if (response.status === 409) {
      alert(
        "Opintojaksoa ei voi poistaa, koska siihen on liitetty tehtäviä. Poista ensin opintojakson tehtävät."
      );
      return;
    }

    if (!response.ok) {
      throw new Error("Opintojakson poistaminen epäonnistui.");
    }

    await fetchCourses();
    await fetchTasks();

  } catch (error) {
    console.error("Course deletion failed:", error);
    alert("Opintojakson poistaminen epäonnistui.");
  }
}

  // Muokataan opintojaksoa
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
        const response = await fetch(
        `http://localhost:3000/api/courses/${id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newName,
            description: newDescription?.trim() ?? "",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Opintojakson muokkaaminen epäonnistui.")
      }

      await fetchCourses();

    } catch (error) {
      console.error("Course update failed", error);
      alert("Opintojakson muokkaaminen epäonnistui. Yritä uudelleen.");
    }
  }

  // Haetaan opintojaksot ja tehtävät sivun avautuessa.
useEffect(() => {
  fetchCourses();
  fetchTasks();
}, []);
  

    return (
       <div className="min-h-screen bg-slate-100">

        <div className="flex flex-col md:flex-row min-h-screen">

      <Sidebar />
            

        
    <main className="flex-1 min-w-0 p-4 md:p-8">

    <div className="flex justify-between items-start mb-8">

        

    <div>
      <h1 className="text-3xl font-bold mb-2">
        Omat opintojaksot
      </h1>

      <p className="text-slate-600">
        Hallitse opintojaksojasi ja niiden tehtäviä.
      </p>
     </div>

        
    <button
        onClick={() => setShowForm(true)}
      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
    >
      + Lisää opintojakso
    </button>

    </div>
        {/* Opintojakson lisäyslomake */}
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
    tasks={tasks.filter(
      (tasks) => Number(tasks.course_id) === Number(course.id)
      ).length}
    onDelete={() => handleDeleteCourse(course.id)}
    onEdit={handleEditCourse}
  />
))}
</main>
</div>
</div>
);
}