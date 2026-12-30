
import { useState } from "react";

function StudentRegistrationForm({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};

    if (name.trim().length < 2) {
      newErrors.name = "Enter a name with at least 2 characters.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!course) {
      newErrors.course = "Please select a course.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    onRegister({
      name: name.trim(),
      email: email.trim(),
      course
    });

    setName("");
    setEmail("");
    setCourse("");
    setErrors({});

    alert("Student registered successfully!");
  }

  return (
    <section className="page">
      <h2>Student Registration</h2>
      <p>Enter student details to register.</p>

      <form className="info-card" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="studentName">Student Name</label>
          <input
            id="studentName"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter student name"
          />
          {errors.name && <p className="error-message">{errors.name}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="studentEmail">Email Address</label>
          <input
            id="studentEmail"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="student@example.com"
          />
          {errors.email && <p className="error-message">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="studentCourse">Course</label>
          <select
            id="studentCourse"
            name="course"
            value={course}
            onChange={(event) => setCourse(event.target.value)}
          >
            <option value="">Select a course</option>
            <option value="Java Full Stack">Java Full Stack</option>
            <option value="Frontend Development">Frontend Development</option>
            <option value="Python Development">Python Development</option>
            <option value="Data Science">Data Science</option>
          </select>
          {errors.course && <p className="error-message">{errors.course}</p>}
        </div>

        <button type="submit" className="register-button">
          Register Student
        </button>
      </form>
    </section>
  );
}

export default StudentRegistrationForm;
