
function Students({ students }) {
  return (
    <section className="page">
      <span className="tag">OUR STUDENTS</span>
      <h2>Registered Students</h2>
      <p>Total registered students: {students.length}</p>

      {students.length === 0 ? (
        <div className="info-card">
          <h3>No students registered yet</h3>
          <p>Open Registration and register your first student.</p>
        </div>
      ) : (
        <div className="student-list">
          {students.map((student) => (
            <div className="student-card" key={student.id}>
              <div className="student-avatar">
                {student.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{student.name}</h3>
                <p>{student.email}</p>
                <p>{student.course}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Students;
