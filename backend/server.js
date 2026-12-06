require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");

const attendanceRoutes = require("./routes/attendanceRoutes");
const riskRoutes = require("./routes/riskroutes");
const recoveryRoutes = require("./routes/recoveryRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/attendance", attendanceRoutes);
app.use("/api/risk", riskRoutes);
app.use("/api/recovery", recoveryRoutes);
app.use("/api/dashboard", dashboardRoutes);


// Home route
app.get("/", (req, res) => {
    res.send("Welcome to AttendIQ Backend!");
});

// Database health check
app.get("/api/health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "AttendIQ backend is running!",
            database: "Connected successfully",
            databaseTime: result.rows[0].now
        });
    } catch (error) {
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Student APIs
app.use("/api/students", studentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`AttendIQ server running on port ${PORT}`);
});