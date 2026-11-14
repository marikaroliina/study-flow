export default function Dashboard() {

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}

      <header className="bg-white shadow-sm p-6">
        <h1 className="text-4xl font-bold text-center text-slate-900">
          Study Flow
        </h1>
      </header>

    <div className="flex">

      {/*Navigation*/}
      <aside className="w-64 min-h-screen bg-indigo-900 text-white p-6">
        <nav className="space-y-4">
          <a href="#" className="block hover:text-blue-300">Dashboard</a>
          <a href="#" className="block hover:text-blue-300">My Courses</a>
          <a href="#" className="block hover:text-blue-300">Tasks</a>
          <a href="#" className="block hover:text-blue-300">Statistics</a>
        </nav>
      </aside>
      
      {/* Main content */}
      <main className="flex-1 p-8">

        <div className="text-center">
        <h2 className="text-3xl font-semibold mb-10">
          Welcome to Study Flow! {/* Liitetään myöhemmin käyttäjän nimi */}
        </h2>
      </div>

        {/* Dashboard cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-100 border-l-8 border-blue-700 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold">
              My Courses
            </h2>

            <p className="text-4xl font-bold mt-4">2</p> {/* Liitetään myöhemmin käyttäjän dataan */}
          </div>
          
          <div className="bg-slate-100 border-l-8 border-emerald-700 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold">
              My Tasks
            </h2>

            <p className="text-4xl font-bold mt-4">4</p> {/* Liitetään myöhemmin käyttäjän dataan */}
          </div>

          <div className="bg-slate-100 border-l-8 border-amber-600 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold">
              Study Time
            </h2>

            <p className="text-4xl font-bold mt-4">7 h</p> {/* Liitetään myöhemmin käyttäjän dataan */}
          </div>

          {/*Deadline & tasks cards*/}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-8">

            {/*Deadline card*/}
            <div className="bg-slate-100 border-l-8 border-yellow-400 rounded-xl shadow-sm p-6 min-h-[320px]">
              <h2 className="text-xl font-semibold mb-4">
                Upcoming Deadlines   {/* Liitetään myöhemmin käyttäjän dataan */}
              </h2>

              <p className="text-slate-500 italic">
                No upcoming deadlines
              </p>
            </div>

            {/*Tasks card*/}
            <div className="bg-slate-100 border-l-8 border-red-600 rounded-xl shadow-sm p-6 min-h-[320px]">
              <h2 className="text-xl font-semibold mb-4">
                Tasks
              </h2>
              <p className="text-slate-500 italic">
                No tasks yet  {/* Liitetään myöhemmin käyttäjän dataan */}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
    </div>  

   );
}