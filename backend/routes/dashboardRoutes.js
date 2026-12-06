const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/stats", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM students
                 WHERE is_active = TRUE) AS total_students,

                (SELECT COUNT(*) FROM courses)
                 AS total_courses,

                (SELECT COUNT(*) FROM student_risk_report)
                 AS total_attendance_records,

                (SELECT COUNT(*) FROM student_risk_report
                 WHERE risk_level = 'HIGH RISK')
                 AS high_risk_count,

                (SELECT COUNT(*) FROM student_risk_report
                 WHERE risk_level = 'MEDIUM RISK')
                 AS medium_risk_count,

                (SELECT COUNT(*) FROM student_risk_report
                 WHERE risk_level = 'LOW RISK')
                 AS low_risk_count,

                (SELECT ROUND(AVG(attendance_percentage), 2)
                 FROM student_attendance_summary)
                 AS average_attendance
        `);

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Dashboard error details:", error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;