import React, { useEffect, useState } from "react";
import axios from "axios";

function RecordAttendance() {
  const [options, setOptions] = useState({
    enrollments: [],
    sessions: []
  });

  const [form, setForm] = useState({
    enrollment_id: "",
    session_id: "",
    course_id: "",
    status: "PRESENT"
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load enrollment and session dropdown data
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/attendance/options`
        );

        setOptions(response.data);
      } catch (err) {
        setError("Unable to load attendance options.");
      } finally {
        setLoading(false);
      }
    };

    loadOptions();
  }, []);

  // Handle enrollment selection
  const handleEnrollmentChange = (e) => {
    const selectedId = e.target.value;

    const selectedEnrollment = options.enrollments.find(
      (item) => String(item.enrollment_id) === selectedId
    );

    setForm({
      ...form,
      enrollment_id: selectedId,
      course_id: selectedEnrollment
        ? String(selectedEnrollment.course_id)
        : "",
      session_id: ""
    });

    setMessage("");
    setError("");
  };

  // Handle other form fields
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Filter sessions based on selected course
  const filteredSessions = options.sessions.filter(
    (session) =>
      String(session.course_id) === form.course_id
  );

  // Submit attendance
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/attendance/record`,
        {
          enrollment_id: Number(form.enrollment_id),
          session_id: Number(form.session_id),
          course_id: Number(form.course_id),
          status: form.status
        }
      );

      setMessage(response.data.message);

      setForm({
        enrollment_id: "",
        session_id: "",
        course_id: "",
        status: "PRESENT"
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to record attendance."
      );
    }
  };

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading options...</p>;
  }

  return (
    <div style={{ padding: "30px" }}>
      <h2>Record Student Attendance</h2>
      <p>Select a student, course enrollment and class session.</p>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          maxWidth: "500px"
        }}
      >
        <label>Student and Course Enrollment</label>
        <br /><br />

        <select
          name="enrollment_id"
          value={form.enrollment_id}
          onChange={handleEnrollmentChange}
          required
          style={{ width: "100%", padding: "10px" }}
        >
          <option value="">Select student and course</option>

          {options.enrollments.map((item) => (
            <option
              key={item.enrollment_id}
              value={item.enrollment_id}
            >
              {item.roll_number} - {item.student_name}
              {" | "}
              {item.course_code} - {item.course_name}
            </option>
          ))}
        </select>

        <br /><br />

        <label>Class Session</label>
        <br /><br />

        <select
          name="session_id"
          value={form.session_id}
          onChange={handleChange}
          required
          disabled={!form.course_id}
          style={{ width: "100%", padding: "10px" }}
        >
          <option value="">Select class session</option>

          {filteredSessions.map((session) => (
            <option
              key={session.session_id}
              value={session.session_id}
            >
              Session {session.session_id}
              {" | "}
              {session.topic || "Class session"}
              {" | "}
              {new Date(session.session_date).toLocaleDateString()}
            </option>
          ))}
        </select>

        <br /><br />

        <label>Attendance Status</label>
        <br /><br />

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          style={{ width: "100%", padding: "10px" }}
        >
          <option value="PRESENT">Present</option>
          <option value="ABSENT">Absent</option>
          <option value="LATE">Late</option>
          <option value="EXCUSED">Excused</option>
        </select>

        <br /><br />

        <button type="submit" disabled={!form.session_id}>
          Submit Attendance
        </button>
      </form>

      {message && (
        <p style={{ color: "green" }}>{message}</p>
      )}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}
    </div>
  );
}

export default RecordAttendance;