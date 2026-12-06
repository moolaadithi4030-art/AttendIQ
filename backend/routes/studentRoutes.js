const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// 1. GET all active students
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                s.student_id,
                s.roll_number,
                s.name,
                s.email,
                s.admission_year,
                d.department_name
            FROM students s
            LEFT JOIN departments d
                ON s.department_id = d.department_id
            WHERE s.is_active = TRUE
            ORDER BY s.student_id
        `);

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. GET student by ID
router.get("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM students WHERE student_id = $1 AND is_active = TRUE",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. CREATE a student
router.post("/", async (req, res) => {
    try {
        const {
            roll_number,
            name,
            email,
            department_id,
            admission_year
        } = req.body;

        if (!roll_number || !name || !email || !department_id) {
            return res.status(400).json({
                message: "Roll number, name, email and department are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO students
            (roll_number, name, email, department_id, admission_year)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                roll_number,
                name,
                email,
                department_id,
                admission_year || null
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 4. UPDATE a student
router.put("/:id", async (req, res) => {
    try {
        const {
            roll_number,
            name,
            email,
            department_id,
            admission_year
        } = req.body;

        const result = await pool.query(
            `UPDATE students
             SET roll_number = $1,
                 name = $2,
                 email = $3,
                 department_id = $4,
                 admission_year = $5
             WHERE student_id = $6 AND is_active = TRUE
             RETURNING *`,
            [
                roll_number,
                name,
                email,
                department_id,
                admission_year || null,
                req.params.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 5. DEACTIVATE a student (soft delete)
router.delete("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            `UPDATE students
             SET is_active = FALSE
             WHERE student_id = $1 AND is_active = TRUE
             RETURNING student_id, name`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deactivated successfully",
            student: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;