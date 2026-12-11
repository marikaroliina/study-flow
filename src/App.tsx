import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Courses from "./pages/Courses";
import Tasks from "./pages/Tasks";
import StudyTimer from "./pages/StudyTimer";
import Statistics from "./pages/Statistics";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (

    <BrowserRouter>
      <Routes>

        {/* Julkiset sivut */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Kirjautumista vaativat sivut */}
        <Route element={<ProtectedRoute />}>

        <Route path="/" element={<Dashboard />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/study-timer" element={<StudyTimer />} />
        <Route path="/statistics" element={<Statistics />} />

        </Route>
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;