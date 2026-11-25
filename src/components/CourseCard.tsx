import { useState } from "react";

type CourseCardProps = {
  id: number;
  title: string;
  description: string;
  credits: number;
  tasks: number;
  onDelete: () => void;
  onEdit: (
    id: number,
    title: string,
    description: string
  ) => void;
};

export default function CourseCard({
  id,
  title,
  description,
  credits,
  tasks,
  onDelete,
  onEdit,
}: CourseCardProps) {

    // Hallitsee kolmen pisteen valikon näkyvyyttä
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="mt-4 bg-white rounded-xl shadow-sm p-6 relative">

        {/* Kurssikortin sisältö */}
      <div className="flex justify-between items-start">

        <div>

            {/*Kurssin nimi ja opintopisteet */}
          <div className="flex items-center gap-3">

            <h2 className="text-xl font-semibold">
              {title}
            </h2>

            <span className="bg-slate-100 text-slate-600 text-sm px-2 py-1 rounded">
              {credits} op
            </span>

          </div>

            {/* Kurssin kuvaus */}
          <p className="text-slate-600 mt-2">
            {description}
          </p>

            {/* Tehtävien määrä */}
          <p className="text-sm text-slate-500 mt-3">
            {tasks} tehtävää
          </p>

        </div>

          {/* Kolmen pisteen valikko */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-slate-400 hover:text-slate-600"
        >
          ⋮
        </button>

          {/* Kurssin toiminnot */}
        {menuOpen && (
          <div className="absolute right-6 top-16 bg-white border rounded-lg shadow-md w-44">

            <button
              onClick={() => onEdit(id, title, description)}
              className="block w-full text-left px-4 py-2 hover:bg-slate-100">
              Muokkaa opintojaksoa
            </button>

            <button
              onClick={onDelete} 
              className="block w-full text-left px-4 py-2 text-red-600 hover:bg-slate-100">
              Poista opintojakso
            </button>

          </div>
        )}

      </div>

    </div>
  );
}