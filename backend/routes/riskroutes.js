const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// Get all students with their risk levels
router.get("/", async (req, res) => {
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

// Get only high-risk students
router.get("/high", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM student_risk_report
      WHERE risk_level = 'HIGH RISK'
      ORDER BY attendance_percentage ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("High-risk error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get only medium-risk students
router.get("/medium", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM student_risk_report
      WHERE risk_level = 'MEDIUM RISK'
      ORDER BY attendance_percentage ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Medium-risk error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;