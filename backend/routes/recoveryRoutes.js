const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// Calculate classes needed to reach 75% attendance
router.get("/:studentId", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          student_id,
          roll_number,
          student_name,
          course_id,
          course_name,
          eligible_classes,
          present_classes,
          late_classes,
          attendance_percentage,
          CEIL(
            GREATEST(
              0,
              (0.75 * eligible_classes -
              (present_classes + 0.5 * late_classes)) / 0.25
            )
          )::INTEGER AS classes_needed
       FROM student_attendance_summary
       WHERE student_id = $1`,
      [req.params.studentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Attendance data not found for this student"
      });
    }

    res.json(result.rows);
  } catch (error) {
    console.error("Recovery planner error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;