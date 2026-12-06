import React, { useEffect, useState } from "react";
import axios from "axios";

function Risk() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/api/risk`)
      .then(response => {
        setRecords(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("Unable to load risk records.");
        setLoading(false);
      });
  }, []);

  const highRisk = records.filter(
    item => item.risk_level === "HIGH RISK"
  );

  const mediumRisk = records.filter(
    item => item.risk_level === "MEDIUM RISK"
  );

  return (
    <div style={{ padding: "30px" }}>
      <h2>Early Warning System</h2>
      <p>Identify students who need attendance improvement.</p>

      {loading && <p>Loading risk records...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <>
          <div style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            margin: "25px 0"
          }}>
            <div style={{
              background: "#fee2e2",
              padding: "20px",
              borderRadius: "10px",
              minWidth: "180px"
            }}>
              <h3>High Risk</h3>
              <h2>{highRisk.length}</h2>
            </div>

            <div style={{
              background: "#fef3c7",
              padding: "20px",
              borderRadius: "10px",
              minWidth: "180px"
            }}>
              <h3>Medium Risk</h3>
              <h2>{mediumRisk.length}</h2>
            </div>
          </div>

          <h3>Students Requiring Attention</h3>

          <div style={{ overflowX: "auto" }}>
            <table
              border="1"
              cellPadding="12"
              style={{
                width: "100%",
                background: "white",
                borderCollapse: "collapse"
              }}
            >
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Attendance</th>
                  <th>Risk Level</th>
                </tr>
              </thead>

              <tbody>
                {records
                  .filter(item => item.risk_level !== "LOW RISK")
                  .map((item, index) => (
                    <tr key={`${item.student_id}-${item.course_id}-${index}`}>
                      <td>{item.roll_number}</td>
                      <td>{item.student_name}</td>
                      <td>{item.course_name}</td>
                      <td>{item.attendance_percentage}%</td>
                      <td style={{
                        color: item.risk_level === "HIGH RISK"
                          ? "red"
                          : "#d97706",
                        fontWeight: "bold"
                      }}>
                        {item.risk_level}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {highRisk.length + mediumRisk.length === 0 && (
            <p>No students currently require attendance alerts.</p>
          )}
        </>
      )}
    </div>
  );
}

export default Risk;