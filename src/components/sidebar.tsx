import { NavLink, useNavigate} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
    const navigate = useNavigate();
    const { logout} = useAuth();

    const navItems = [
        { name: "Etusivu", path: "/" },
        { name: "Opintojaksot", path: "/courses"},
        { name: "Tehtävät", path: "/tasks"},
        { name: "Tilastot", path: "/statistics"},
        { name: "Opiskeluaika", path: "/study-timer"},
    ];

    async function handleLogout() {
        try {
            await logout();
            navigate("/login", { replace: true});
        }   catch (error) {
            console.error("Uloskirjautuminen epäonnistui:", error);
            alert("Uloskirjautuminen epäonnistui. Yritä uudelleen.");
        }
    }

    return (
        <aside className="w-full md:w-64 md:shrink-0 bg-gradient-to-b from-indigo-950 to-blue-950 text-white p-6 flex flex-col">

            {/* Navigaatio */}

            <nav className="space-y-2">

                {navItems.map((item) => (

                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        className={({ isActive}) =>
                            `block px-4 py-3 rounded-lg transition-colors ${isActive
                                ? "bg-blue-600 text-white font-semibold"
                                : "text-slate-200 hover:bg-white/10 hover:text-white"
                            }`
                        }
                        >
                            {item.name}
                        </NavLink>
                ))}

                </nav>

                {/* Uloskirjautuminen */}
                <div className="mt-auto pt-8">

                    <button 
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 text-white hover:text-blue-300 transition-colors">

                            <svg 
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                aria-hidden="true"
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
    );
}