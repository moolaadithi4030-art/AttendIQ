import React, { useEffect, useState } from "react";
import axios from "axios";

function Students() {
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    roll_number: "",
    name: "",
    email: "",
    department_id: "",
    admission_year: ""
  });

  const emptyForm = {
    roll_number: "",
    name: "",
    email: "",
    department_id: "",
    admission_year: ""
  };

  const loadStudents = () => {
    axios.get(`${import.meta.env.VITE_API_URL}/api/students`)
      .then(response => setStudents(response.data))
      .catch(() => setError("Unable to load students."));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const studentData = {
      ...form,
      department_id: Number(form.department_id),
      admission_year: form.admission_year
        ? Number(form.admission_year)
        : null
    };

    try {
      if (editingId !== null) {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/api/students/${editingId}`,
          studentData
        );

        setMessage("Student updated successfully!");
        setEditingId(null);
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/api/students`,
          studentData
        );

        setMessage("Student added successfully!");
      }

      setForm(emptyForm);
      loadStudents();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save student details."
      );
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.student_id);

    setForm({
      roll_number: student.roll_number || "",
      name: student.name || "",
      email: student.email || "",
      department_id: student.department_id ?? "",
      admission_year: student.admission_year ?? ""
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
  };

  const handleDelete = async (studentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this student?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/students/${studentId}`
      );

      setMessage("Student deactivated successfully!");
      loadStudents();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to deactivate student."
      );
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>Student Management</h2>
      <p>Register and manage college students.</p>

      <h3>
        {editingId !== null ? "Edit Student" : "Add New Student"}
      </h3>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          maxWidth: "500px"
        }}
      >
        <input
          name="roll_number"
          placeholder="Roll Number"
          value={form.roll_number}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          name="name"
          placeholder="Student Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          name="email"
          type="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          name="department_id"
          type="number"
          placeholder="Department ID"
          value={form.department_id}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          name="admission_year"
          type="number"
          placeholder="Admission Year"
          value={form.admission_year}
          onChange={handleChange}
          required
        />

        <br /><br />

        <button type="submit">
          {editingId !== null ? "Update Student" : "Add Student"}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={handleCancel}
            style={{ marginLeft: "10px" }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      {message && (
        <p style={{ color: "green" }}>{message}</p>
      )}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      <h3>Registered Students</h3>

      <table
        border="1"
        cellPadding="10"
        style={{
          background: "white",
          borderCollapse: "collapse"
        }}
      >
        <thead>
          <tr>
            <th>ID</th>
            <th>Roll Number</th>
            <th>Name</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map(student => (
            <tr key={student.student_id}>
              <td>{student.student_id}</td>
              <td>{student.roll_number}</td>
              <td>{student.name}</td>
              <td>{student.email}</td>

              <td>
                <button
                  type="button"
                  onClick={() => handleEdit(student)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(student.student_id)}
                  style={{ marginLeft: "8px" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Students;