
function Home({ studentName, course }) {
  return (
    <main className="home">
      <p className="label">STUDENT DASHBOARD</p>

      <h2>Welcome, {studentName}!</h2>

      <p>
        Welcome to your learning portal.
        Start learning and building new skills.
      </p>

      <div className="course-box">
        <p>Your Current Course</p>
        <h3>{course}</h3>
      </div>
    </main>
  );
}

export default Home;
