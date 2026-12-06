import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation
} from "react-router-dom";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import Students from "./pages/Student.jsx";
import Attendance from "./pages/attendance.jsx";
import Risk from "./pages/risk.jsx";
import Recovery from "./pages/recovery.jsx";
import RecordAttendance from "./pages/recordattendance.jsx";

const navItems = [
  { path: "/", label: "Dashboard", icon: "◫" },
  { path: "/students", label: "Students", icon: "♙" },
  { path: "/attendance", label: "Attendance Analytics", icon: "▥" },
  { path: "/risk", label: "Early Warning", icon: "◉" },
  { path: "/recovery", label: "Recovery Planner", icon: "↗" },
  { path: "/record", label: "Record Attendance", icon: "✚" }
];

const chartColors = ["#ef4444", "#f59e0b", "#10b981"];

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [riskData, setRiskData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const requests = [
      axios.get(`${import.meta.env.VITE_API_URL}/api/dashboard/stats`),
      axios.get(`${import.meta.env.VITE_API_URL}/api/risk`),
      axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/risk`),
      axios.get(`${import.meta.env.VITE_API_URL}/api/attendance/department-analytics`)
    ];

    Promise.allSettled(requests).then(results => {
      if (results[0].status === "fulfilled")
        setStats(results[0].value.data);

      if (results[1].status === "fulfilled")
        setRiskData(results[1].value.data);

      if (results[2].status === "fulfilled")
        setAttendanceData(results[2].value.data);

      if (results[3].status === "fulfilled")
        setDepartmentData(results[3].value.data);

      if (results.some(r => r.status === "rejected"))
        setError("Some dashboard information could not be loaded.");
    });
  }, []);

  const riskChart = [
    {
      name: "High Risk",
      value: riskData.filter(r => r.risk_level === "HIGH RISK").length
    },
    {
      name: "Medium Risk",
      value: riskData.filter(r => r.risk_level === "MEDIUM RISK").length
    },
    {
      name: "Low Risk",
      value: riskData.filter(r => r.risk_level === "LOW RISK").length
    }
  ];

  const courseMap = {};

  attendanceData.forEach(record => {
    const course = record.course_name || "Unknown Course";
    const percentage = Number(record.attendance_percentage);

    if (!courseMap[course]) {
      courseMap[course] = { total: 0, count: 0 };
    }

    if (Number.isFinite(percentage)) {
      courseMap[course].total += percentage;
      courseMap[course].count++;
    }
  });

  const courseChart = Object.entries(courseMap).map(([course, data]) => ({
    course,
    attendance: data.count
      ? Number((data.total / data.count).toFixed(2))
      : 0
  }));

  const cards = [
    {
      title: "Total Students",
      value: stats?.total_students,
      icon: "♙",
      color: "blue",
      subtitle: "Registered students"
    },
    {
      title: "Total Courses",
      value: stats?.total_courses,
      icon: "▤",
      color: "purple",
      subtitle: "Available courses"
    },
    {
      title: "High Risk",
      value: stats?.high_risk_count,
      icon: "⚠",
      color: "red",
      subtitle: "Need immediate attention"
    },
    {
      title: "Medium Risk",
      value: stats?.medium_risk_count,
      icon: "◉",
      color: "orange",
      subtitle: "Need monitoring"
    },
    {
      title: "Low Risk",
      value: stats?.low_risk_count,
      icon: "✓",
      color: "green",
      subtitle: "Performing well"
    },
    {
      title: "Average Attendance",
      value: stats?.average_attendance != null
        ? `${stats.average_attendance}%`
        : "N/A",
      icon: "▥",
      color: "cyan",
      subtitle: "Overall attendance"
    }
  ];
  return (
    <main className="main-content">

      <div className="welcome-section">
        <div>
          <div className="eyebrow">OVERVIEW / DASHBOARD</div>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back! Here's what's happening across your institution.
          </p>
        </div>

        <div className="live-status">
          <span className="live-dot"></span>
          Live Database
        </div>
      </div>

      {error && (
        <div className="error-banner">⚠ {error}</div>
      )}

      <div className="section-heading">
        <div>
          <h2>Institution Overview</h2>
          <p>Your key performance indicators at a glance</p>
        </div>
        <span className="section-tag">LIVE STATISTICS</span>
      </div>

      <div className="stats-grid">
        {cards.map(card => (
          <div className="stat-card" key={card.title}>
            <div className="stat-top">
              <div className={`stat-icon ${card.color}`}>
                {card.icon}
              </div>
              <span className="stat-indicator">● Live</span>
            </div>

            <p className="stat-title">{card.title}</p>
            <h2 className="stat-value">
              {stats ? (card.value ?? "N/A") : "—"}
            </h2>
            <p className="stat-subtitle">{card.subtitle}</p>
          </div>
        ))}
      </div>

      <div className="section-heading chart-heading">
        <div>
          <h2>Performance Analytics</h2>
          <p>
            Visual insights into student attendance and performance
          </p>
        </div>
        <span className="analytics-icon">✦ Analytics</span>
      </div>

      <div className="charts-grid">

        <section className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Risk Distribution</h3>
              <p>Student performance categories</p>
            </div>
            <span className="chart-symbol red-symbol">◉</span>
          </div>

          <ResponsiveContainer width="100%" height={290}>
            <PieChart>
              <Pie
                data={riskChart}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="46%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={5}
                cornerRadius={5}
                label
              >
                {riskChart.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={chartColors[index]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </section>

        <section className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Course Attendance</h3>
              <p>Average attendance by course</p>
            </div>
            <span className="chart-symbol blue-symbol">▥</span>
          </div>

          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={courseChart}>
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e9edf5"
              />
              <XAxis
                dataKey="course"
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip />
              <Bar
                dataKey="attendance"
                name="Average Attendance (%)"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
                maxBarSize={35}
              />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="chart-card department-card">
          <div className="chart-header">
            <div>
              <h3>Department-wise Attendance</h3>
              <p>Compare attendance across departments</p>
            </div>
            <span className="chart-symbol green-symbol">▤</span>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={departmentData}>
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e9edf5"
              />
              <XAxis
                dataKey="department_name"
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={65}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip />
              <Bar
                dataKey="average_attendance"
                name="Average Attendance (%)"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        </section>

      </div>

      <footer className="dashboard-footer">
        <span>AttendIQ © 2026</span>
        <span>Smart Attendance Intelligence Platform</span>
      </footer>

    </main>
  );
}
function AppLayout() {
  const location = useLocation();

  const currentPage =
    navItems.find(item =>
      item.path === location.pathname
    )?.label || "Dashboard";

  return (
    <div className="app-shell">

      <style>{`

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          background: #f5f7fc;
          color: #18233b;
        }

        .app-shell {
          min-height: 100vh;
          display: flex;
          background: #f5f7fc;
        }

        .sidebar {
          width: 255px;
          min-width: 255px;
          min-height: 100vh;
          background: #111b32;
          color: white;
          padding: 28px 18px;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          z-index: 10;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 10px 35px;
        }

        .brand-logo {
          width: 43px;
          height: 43px;
          border-radius: 13px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg,#6366f1,#8b5cf6);
          font-size: 23px;
          font-weight: bold;
          box-shadow: 0 5px 20px #6366f155;
        }

        .brand h2 {
          font-size: 22px;
          margin: 0;
          letter-spacing: -0.7px;
        }

        .brand small {
          color: #8e9bb5;
          font-size: 10px;
          letter-spacing: 1.3px;
        }

        .nav-label {
          color: #71809d;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          padding: 0 12px;
          margin: 5px 0 13px;
        }

        .nav-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 13px;
          text-decoration: none;
          color: #aab5cb;
          padding: 13px 14px;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 500;
          transition: all .2s ease;
        }

        .nav-link:hover {
          color: white;
          background: #ffffff12;
          transform: translateX(3px);
        }

        .nav-link.active {
          background: linear-gradient(100deg,#5145cd,#7564ef);
          color: white;
          box-shadow: 0 5px 18px #5145cd45;
        }

        .nav-icon {
          width: 22px;
          text-align: center;
          font-size: 18px;
        }

        .sidebar-bottom {
          margin-top: auto;
        }

        .sidebar-note {
          background: #ffffff0b;
          border: 1px solid #ffffff12;
          border-radius: 13px;
          padding: 16px;
          margin: 20px 0 12px;
        }

        .sidebar-note strong {
          font-size: 12px;
          display: block;
          margin-bottom: 7px;
        }

        .sidebar-note p {
          color: #8e9bb5;
          font-size: 11px;
          line-height: 1.6;
          margin: 0;
        }

        .sidebar-footer {
          border-top: 1px solid #ffffff15;
          padding: 17px 8px 0;
          color: #8190aa;
          font-size: 11px;
        }

        .main-area {
          flex: 1;
          min-width: 0;
        }

        .topbar {
          height: 76px;
          background: white;
          border-bottom: 1px solid #edf0f6;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 38px;
        }

        .topbar-title {
          font-size: 14px;
          font-weight: 650;
          color: #26334d;
        }

        .topbar-subtitle {
          color: #94a0b4;
          font-size: 11px;
          margin-top: 4px;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .system-badge {
          padding: 9px 13px;
          background: #f0fdf4;
          color: #15803d;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 650;
        }

        .avatar {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: white;
          font-weight: 700;
          background: linear-gradient(135deg,#6366f1,#8b5cf6);
        }

        .main-content {
          padding: 35px 38px;
          max-width: 1600px;
          margin: auto;
        }

        .welcome-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 35px;
        }

        .eyebrow {
          color: #818cf8;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 1.6px;
          margin-bottom: 11px;
        }

        .welcome-section h1 {
          font-size: 29px;
          letter-spacing: -1px;
          margin: 0 0 9px;
          color: #17233d;
        }

        .welcome-section p {
          color: #8793a8;
          font-size: 13px;
          margin: 0;
        }

        .live-status {
          background: white;
          padding: 11px 15px;
          border-radius: 25px;
          font-size: 11px;
          color: #475569;
          box-shadow: 0 3px 12px #17255408;
          white-space: nowrap;
        }

        .live-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10b981;
          margin-right: 7px;
          box-shadow: 0 0 0 4px #10b98120;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 17px;
          gap: 12px;
        }

        .section-heading h2 {
          margin: 0 0 5px;
          font-size: 17px;
          color: #26334d;
        }

        .section-heading p {
          margin: 0;
          font-size: 11px;
          color: #94a0b4;
        }

        .section-tag, .analytics-icon {
          font-size: 10px;
          color: #6366f1;
          background: #eeefff;
          border-radius: 7px;
          padding: 8px 11px;
          font-weight: 700;
          letter-spacing: .5px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 17px;
        }

        .stat-card {
          background: white;
          border: 1px solid #edf0f6;
          border-radius: 16px;
          padding: 21px;
          box-shadow: 0 4px 18px #17255407;
          transition: transform .2s, box-shadow .2s;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 25px #17255412;
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 18px;
        }

        .stat-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          font-size: 22px;
          font-weight: 700;
        }

        .stat-icon.blue { background:#eaf1ff;color:#3b82f6; }
        .stat-icon.purple { background:#f1eaff;color:#8b5cf6; }
        .stat-icon.red { background:#fff0f0;color:#ef4444; }
        .stat-icon.orange { background:#fff5e8;color:#f59e0b; }
        .stat-icon.green { background:#e9faf2;color:#10b981; }
        .stat-icon.cyan { background:#e7faff;color:#0891b2; }

        .stat-indicator {
          color: #10b981;
          font-size: 10px;
          font-weight: 650;
        }

        .stat-title {
          color: #8490a5;
          font-size: 12px;
          margin: 0 0 8px;
        }

        .stat-value {
          font-size: 29px;
          letter-spacing: -.7px;
          color: #1d2a44;
          margin: 0 0 7px;
        }

        .stat-subtitle {
          font-size: 10px;
          color: #a0aabc;
          margin: 0;
        }

        .chart-heading {
          margin-top: 38px;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 19px;
        }

        .chart-card {
          background: white;
          border: 1px solid #edf0f6;
          border-radius: 17px;
          padding: 22px;
          min-width: 0;
          box-shadow: 0 4px 18px #17255407;
        }

        .department-card {
          grid-column: 1 / -1;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .chart-header h3 {
          margin: 0 0 6px;
          font-size: 14px;
          color: #26334d;
        }

        .chart-header p {
          margin: 0;
          font-size: 10px;
          color: #9aa5b7;
        }

        .chart-symbol {
          width: 37px;
          height: 37px;
          border-radius: 11px;
          display: grid;
          place-items: center;
          font-size: 18px;
        }

        .red-symbol { background:#fff0f0;color:#ef4444; }
        .blue-symbol { background:#eaf1ff;color:#6366f1; }
        .green-symbol { background:#e9faf2;color:#10b981; }

        .error-banner {
          background: #fff1f2;
          color: #be123c;
          padding: 13px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          font-size: 12px;
        }

        .dashboard-footer {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-top: 35px;
          padding: 20px 0 5px;
          border-top: 1px solid #e9edf5;
          color: #9aa5b7;
          font-size: 10px;
        }

        @media(max-width:1000px) {
          .sidebar {
            width: 220px;
            min-width: 220px;
          }

          .main-content {
            padding: 28px 22px;
          }

          .stats-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width:700px) {
          .app-shell {
            display: block;
          }

          .sidebar {
            width: 100%;
            min-width: 0;
            height: auto;
            min-height: 0;
            position: relative;
            padding: 16px;
          }

          .brand {
            padding: 0 5px 17px;
          }

          .nav-label, .sidebar-bottom {
            display: none;
          }

          .nav-list {
            flex-direction: row;
            overflow-x: auto;
            padding-bottom: 5px;
          }

          .nav-link {
            white-space: nowrap;
            padding: 10px 12px;
            font-size: 11px;
          }

          .nav-icon {
            width: auto;
          }

          .topbar {
            height: 62px;
            padding: 0 18px;
          }

          .main-content {
            padding: 25px 16px;
          }

          .welcome-section {
            align-items: flex-start;
            flex-direction: column;
          }

          .welcome-section h1 {
            font-size: 24px;
          }

          .charts-grid {
            grid-template-columns: 1fr;
          }

          .department-card {
            grid-column: auto;
          }
        }

        @media(max-width:430px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .stat-card {
            padding: 14px;
          }

          .stat-value {
            font-size: 23px;
          }

          .stat-title {
            font-size: 11px;
          }

          .section-tag, .analytics-icon {
            display: none;
          }

          .dashboard-footer {
            flex-direction: column;
          }
        }

      `}</style>

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-logo">A</div>
          <div>
            <h2>AttendIQ</h2>
            <small>SMART ANALYTICS</small>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="nav-list">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <strong>✦ Smart Attendance</strong>
            <p>
              Monitor performance, identify at-risk students
              and improve academic outcomes.
            </p>
          </div>

          <div className="sidebar-footer">
            AttendIQ Platform<br />
            Version 2.0
          </div>
        </div>

      </aside>

      <div className="main-area">

        <header className="topbar">
          <div>
            <div className="topbar-title">{currentPage}</div>
            <div className="topbar-subtitle">
              Institution Management System
            </div>
          </div>

          <div className="topbar-right">
            <span className="system-badge">● System Online</span>
            <div className="avatar">A</div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/risk" element={<Risk />} />
          <Route path="/recovery" element={<Recovery />} />
          <Route path="/record" element={<RecordAttendance />} />
        </Routes>

      </div>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;