# AttendIQ
SMART ATTENDANCE ANALYTICS AND RISK PREDICTION SYSTEM
AttendIQ – Turning Attendance Data into Actionable Insights

#ATTENDIQ-LIVE DEMO
CLICK HERE TO VIEW ATTENDIQ->https://attend-iq-lilac.vercel.app/record

AttendIQ is a full-stack attendance management and analytics platform built to help schools and colleges move beyond basic roll calls. Instead of just logging who is present or absent, AttendIQ analyzes attendance patterns to spot students at academic risk early—giving educators the insights they need to step in and support student recovery before it’s too late.

Why AttendIQ?

Traditional attendance tracking is often reactive—by the time an institution notices a student is falling behind, it can be difficult to catch up. AttendIQ bridges that gap by transforming raw daily records into visual trends, risk alerts, and recovery tracking across entire departments.

What It Does

• Centralized Dashboard: Get an instant, big-picture snapshot of overall student statistics and daily attendance performance.
• Smart Risk Detection: Automatically flag students whose attendance drops below safe thresholds so faculty can intervene early.
• Recovery Tracking: Monitor the progress of at-risk students over time to ensure they get back on track.
• Department-Wide Insights: Compare attendance trends across different academic departments to identify broader patterns.
• Visual Reports: Explore interactive charts and graphs that make complex attendance data easy to understand at a glance.
• Streamlined Management: Easily maintain student profiles and log daily attendance records in one place.

How It’s Built

AttendIQ uses a modern, reliable web stack designed for smooth data handling and clear visualization:
• Frontend: React.js, JavaScript, CSS, and Recharts for interactive data visualizations
• Backend: Node.js and Express.js, communicating with the client via Axios
• Database: PostgreSQL (managed via pgAdmin)

Core Modules & API Overview

The platform is organized into six core modules—Dashboard, Student Management, Attendance Management, Risk Analysis, Recovery Management, and Department Analytics—powered by clean RESTful endpoints including:
• GET /api/dashboard/stats – Fetches high-level institutional metrics
• GET /api/risk & GET /api/attendance/risk – Retrieves flagged at-risk student data
• GET /api/attendance/department-analytics – Powers cross-department performance comparisons

Getting Started Locally

1. Clone the repository:bash
git clone https://github.com/moolaadithi4030-art/AttendIQ/tree/master

2. Configure the database:
Create a PostgreSQL database and add your credentials to a .env file inside the backend folder. (Make sure .env is listed in your .gitignore so your database passwords stay private.)
3. Launch the backend server:bash
cd backend
npm install
npm start
node server.js

5. Launch the frontend app:
In a new terminal window, run:bash
cd frontend
npm install
npm run dev


Project Status

Completed — Fully functional end-to-end application featuring database integration, REST APIs, risk detection logic, and an interactive analytics dashboard.

