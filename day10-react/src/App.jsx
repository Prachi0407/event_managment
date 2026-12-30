
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink
} from "react-router-dom";

import Home from "./pages/Home";
import About from "./pages/About";
import Students from "./pages/Students";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import StudentRegistrationForm from "./components/StudentRegistrationForm";

import "./App.css";

function App() {
  const [students, setStudents] = useState([]);

  function addStudent(student) {
    setStudents((previousStudents) => [
      ...previousStudents,
      {
        ...student,
        id: Date.now()
      }
    ]);
  }

  return (
    <BrowserRouter>
      <div className="app">
        <header className="site-header">
          <NavLink to="/" className="logo">
            LearnHub<span>.</span>
          </NavLink>

          <nav className="navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/register">Registration</NavLink>
            <NavLink to="/students">Students ({students.length})</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />

            <Route
              path="/register"
              element={
                <StudentRegistrationForm onRegister={addStudent} />
              }
            />

            <Route
              path="/students"
              element={<Students students={students} />}
            />

            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <p>© 2026 LearnHub. Built with React.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
