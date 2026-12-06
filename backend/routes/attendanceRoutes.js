const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET attendance summary for all students
router.get("/summary", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM student_attendance_summary
      ORDER BY attendance_percentage ASC NULLS FIRST
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Attendance summary error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET attendance details for one student
router.get("/student/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM student_attendance_summary
       WHERE student_id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Attendance records not found for this student"
      });
    }

    res.json(result.rows);
  } catch (error) {
    console.error("Student attendance error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET student risk report
router.get("/risk", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM student_risk_report
      ORDER BY attendance_percentage ASC NULLS FIRST
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Risk report error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET data for Record Attendance dropdowns
router.get("/options", async (req, res) => {
  try {
    const enrollments = await pool.query(`
      SELECT
        e.enrollment_id,
        s.student_id,
        s.roll_number,
        s.name AS student_name,
        c.course_id,
        c.course_code,
        c.course_name
      FROM enrollments e
      JOIN students s
        ON e.student_id = s.student_id
      JOIN courses c
        ON e.course_id = c.course_id
      WHERE s.is_active = TRUE
      ORDER BY s.name, c.course_name
    `);

    const sessions = await pool.query(`
      SELECT
        cs.session_id,
        cs.course_id,
        c.course_code,
        c.course_name,
        cs.session_date,
        cs.topic
      FROM class_sessions cs
      JOIN courses c
        ON cs.course_id = c.course_id
      WHERE cs.is_cancelled = FALSE
      ORDER BY cs.session_date DESC
    `);

    res.json({
      enrollments: enrollments.rows,
      sessions: sessions.rows
    });

  } catch (error) {
    console.error("Attendance options error:", error.message);
    res.status(500).json({
      error: error.message
    });
  }
});

// POST record attendance with validation
router.post("/record", async (req, res) => {
  const {
    enrollment_id,
    session_id,
    course_id,
    status
  } = req.body;

  const allowedStatuses = [
    "PRESENT",
    "ABSENT",
    "LATE",
    "EXCUSED"
  ];

  if (
    !Number.isInteger(Number(enrollment_id)) ||
    Number(enrollment_id) <= 0 ||
    !Number.isInteger(Number(session_id)) ||
    Number(session_id) <= 0 ||
    !Number.isInteger(Number(course_id)) ||
    Number(course_id) <= 0 ||
    !allowedStatuses.includes(status)
  ) {
    return res.status(400).json({
      message: "Valid enrollment ID, session ID, course ID and status are required."
    });
  }

  try {
    // Verify enrollment and course
    const enrollment = await pool.query(
      `SELECT enrollment_id
       FROM enrollments
       WHERE enrollment_id = $1
       AND course_id = $2`,
      [enrollment_id, course_id]
    );

    if (enrollment.rows.length === 0) {
      return res.status(404).json({
        message: "Enrollment not found or course does not match."
      });
    }

    // Verify session and course
    const session = await pool.query(
      `SELECT session_id
       FROM class_sessions
       WHERE session_id = $1
       AND course_id = $2
       AND is_cancelled = FALSE`,
      [session_id, course_id]
    );

    if (session.rows.length === 0) {
      return res.status(404).json({
        message: "Session not found, course does not match, or session is cancelled."
      });
    }

    // Insert attendance
    const result = await pool.query(
      `INSERT INTO attendance_records
       (enrollment_id, session_id, course_id, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [enrollment_id, session_id, course_id, status]
    );

    res.status(201).json({
      message: "Attendance recorded successfully!",
      attendance: result.rows[0]
    });

  } catch (error) {
    console.error("Attendance recording error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Attendance has already been recorded for this enrollment and session."
      });
    }

    res.status(500).json({
      error: error.message
    });
  }
});

// GET department-wise attendance analytics
router.get("/department-analytics", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        d.department_name,
        COUNT(DISTINCT s.student_id) AS total_students,
        ROUND(
          (
            SUM(
              sas.present_classes +
              sas.late_classes * 0.5
            ) / NULLIF(SUM(sas.eligible_classes), 0)
          ) * 100,
          2
        ) AS average_attendance
      FROM departments d
      JOIN students s
        ON d.department_id = s.department_id
      JOIN student_attendance_summary sas
        ON s.student_id = sas.student_id
      WHERE s.is_active = TRUE
      GROUP BY
        d.department_id,
        d.department_name
      ORDER BY average_attendance DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error("Department analytics error:", error.message);

    res.status(500).json({
      error: error.message
    });
  }
});

module.exports = router;