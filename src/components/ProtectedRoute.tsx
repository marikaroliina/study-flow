import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
    const { user, loading } = useAuth();

    // Odotetaan kirjautumistilan tarkistamista

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-slate-600">
                    Tarkistetaan kirjautumista.
                </p>
            </div>
        );
    }


// Jos käyttäjä ei ole kirjautunut --> ohjataan kirjautumissivulle.

if (!user) {
    return <Navigate to="/login" replace />;
}

// Kirjautunut käyttäjä pääsee suojatulle sivulle.

return <Outlet />;

}