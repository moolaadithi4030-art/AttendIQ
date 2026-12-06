import React, { useState } from "react";
import axios from "axios";

function Recovery() {
  const [studentId, setStudentId] = useState("");
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setRecords([]);
    setLoading(true);

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/recovery/${studentId}`
      );

      setRecords(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to find recovery information."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>Attendance Recovery Planner</h2>
      <p>Find how many consecutive classes a student needs to attend to reach 75%.</p>

      <form onSubmit={handleSearch}>
        <input
          type="number"
          placeholder="Enter Student ID"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
          min="1"
        />

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Calculate Recovery"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {records.map((record) => (
        <div
          key={`${record.student_id}-${record.course_id}`}
          style={{
            background: "white",
            padding: "25px",
            marginTop: "20px",
            borderRadius: "12px",
            maxWidth: "500px"
          }}
        >
          <h3>{record.student_name}</h3>
          <p>Roll Number: {record.roll_number}</p>
          <p>Course: {record.course_name}</p>
          <p>
            Current Attendance: {record.attendance_percentage ?? "N/A"}%
          </p>

          <h3 style={{ color: "#2563eb" }}>
            Classes Needed: {record.classes_needed}
          </h3>

          <p>Target Attendance: 75%</p>
        </div>
      ))}
    </div>
  );
}

export default Recovery;