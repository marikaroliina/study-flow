import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

export default function Dashboard() {

  const navigate = useNavigate();

  return (
    // Koko sivun pääsäiliö.
    // min-h-screen varmistaa, että sivu täyttää vähintään koko näytön korkeuden.
    // bg-slate-100 asettaa sivun taustaväriksi vaaleanharmaan.
    <div className="min-h-screen bg-slate-100">

      {/* Yläpalkki, jossa näytetään sovelluksen nimi */}
      <header className="bg-white shadow-sm p-6">
        <div className="flex justify-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Study Flow
          </h1>
        </div>
      </header>
            

      {/* Sivun sisältö jaetaan kahteen osaan: navigointivalikkoon ja pääsisältöön */}
      <div className="flex">

        {/* Sivupalkki eli navigointivalikko */}
        <aside className="w-64 min-h-screen bg-gradient-to-b from-indigo-950 to-blue-950 text-white p-6 flex flex-col">

          {/* Navigointilinkit eri sivuille */}
          <nav className="space-y-4">
            <Link to="/" className="block hover:text-blue-300">Dashboard</Link>
            <Link to="/courses" className="block hover:text-blue-300"> My Courses</Link>
            <Link to="/tasks" className="block hover:text-blue-300"> Tasks</Link>
            <Link to="/statistics" className="block hover:text-blue-300"> Statistics</Link>
            <Link to="/study-timer" className="block hover:text-blue-300"> Study Timer</Link>
          </nav>

          <div className="mt-auto pt-8">
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-3 text-white hover:text-blue-300 transition-colors"
            >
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

        {/* Sivun pääsisältöalue */}
        <main className="flex-1 p-8">

          {/* Tervetulo-otsikko sivun yläosassa */}
          <div className="text-center">
            <h2 className="text-3xl font-semibold mb-10">
              Welcome to Study Flow!
              {/* Käyttäjän nimi voidaan lisätä tähän myöhemmin. */}
            </h2>
          </div>

          {/* Dashboardin tilastokorttien asettelu.
              Pienellä näytöllä kortit näkyvät allekkain,
              suuremmalla näytöllä kolmessa sarakkeessa. */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Kurssikortti */}
            <div className="bg-white border-l-8 border-blue-700 rounded-xl shadow-sm p-6">

              {/* Kortin otsikko */}
              <h2 className="text-xl font-semibold">
                My Courses
              </h2>

              {/* Kurssien lukumäärä.
                  Tähän liitetään myöhemmin käyttäjän todellinen kurssidataa. */}
              <p className="text-4xl font-bold mt-4">2</p>
            </div>

            {/* Tehtävien lukumäärää kuvaava kortti */}
            <div className="bg-white border-l-8 border-emerald-700 rounded-xl shadow-sm p-6">

              {/* Kortin otsikko */}
              <h2 className="text-xl font-semibold">
                My Tasks
              </h2>

              {/* Käyttäjän tehtävien lukumäärä.
                  Tähän liitetään myöhemmin käyttäjän todellinen data. */}
              <p className="text-4xl font-bold mt-4">4</p>
            </div>

            {/* Opiskeluaikaa kuvaava kortti */}
            <div className="bg-white border-l-8 border-amber-600 rounded-xl shadow-sm p-6">

              {/* Kortin otsikko */}
              <h2 className="text-xl font-semibold">
                Study Time
              </h2>

              {/* Käyttäjän opiskeluun käyttämä aika.
                  Tähän liitetään myöhemmin todellinen opiskeluaika. */}
              <p className="text-4xl font-bold mt-4">7 h</p>
            </div>

            {/* Eräpäivien ja tehtävien korttien asettelu.
                Pienellä näytöllä kortit ovat allekkain,
                suurella näytöllä vierekkäin. */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-8">

              {/* Tulevien eräpäivien kortti */}
              <div className="bg-white border-l-8 border-yellow-400 rounded-xl shadow-sm p-6 min-h-[320px]">

                {/* Kortin otsikko */}
                <h2 className="text-xl font-semibold mb-4">
                  Upcoming Deadlines
                  {/* Tähän liitetään myöhemmin käyttäjän tulevat eräpäivät. */}
                </h2>

                {/* Näytetään ilmoitus, jos tulevia eräpäiviä ei ole. */}
                <p className="text-slate-500 italic">
                  No upcoming deadlines
                </p>
              </div>

              {/* Tehtäväkortti */}
              <div className="bg-white border-l-8 border-red-600 rounded-xl shadow-sm p-6 min-h-[320px]">

                {/* Kortin otsikko */}
                <h2 className="text-xl font-semibold mb-4">
                  Tasks
                </h2>

                {/* Näytetään ilmoitus, jos käyttäjällä ei ole vielä tehtäviä.
                    Tähän liitetään myöhemmin käyttäjän omat tehtävät. */}
                <p className="text-slate-500 italic">
                  No tasks yet
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}