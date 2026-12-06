import React, { useEffect, useState } from "react";
import axios from "axios";

function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/risk`)
      .then(response => {
        setRecords(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("Unable to load attendance analytics.");
        setLoading(false);
      });
  }, []);

  const getRiskColor = (risk) => {
    if (risk === "HIGH RISK") return "red";
    if (risk === "MEDIUM RISK") return "#d97706";
    return "green";
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>Attendance Analytics</h2>
      <p>Monitor student attendance and identify attendance risks.</p>

      {loading && <p>Loading attendance records...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            background: "white",
            borderCollapse: "collapse"
          }} border="1" cellPadding="12">

            <thead>
              <tr>
                <th>Student ID</th>
                <th>Roll Number</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Attendance %</th>
                <th>Risk Level</th>
              </tr>
            </thead>

            <tbody>
              {records.map((record, index) => (
                <tr key={`${record.student_id}-${record.course_id}-${index}`}>
                  <td>{record.student_id}</td>
                  <td>{record.roll_number}</td>
                  <td>{record.student_name}</td>
                  <td>{record.course_name}</td>
                  <td>{record.attendance_percentage ?? "N/A"}%</td>
                  <td style={{
                    color: getRiskColor(record.risk_level),
                    fontWeight: "bold"
                  }}>
                    {record.risk_level}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {records.length === 0 && <p>No attendance records found.</p>}
        </div>
      )}
    </div>
  );
}

export default Attendance;