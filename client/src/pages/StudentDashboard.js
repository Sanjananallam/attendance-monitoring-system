import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function StudentDashboard() {
  const [studentData, setStudentData] = useState({
    name: "",
    email: "",
    rollNo: "",
    department: "",
    className: "",
    section: "",
    courseNames: [],
    totalClasses: 0,
    present: 0,
    absent: 0,
    percentage: 0,
  });

  const [attendanceHistory, setAttendanceHistory] = useState([]);

  useEffect(() => {
    fetchStudentAttendance();
  }, []);

  const fetchStudentAttendance = async () => {
    try {
      const loggedInUser = JSON.parse(localStorage.getItem("user"));

      if (!loggedInUser) {
        alert("No user found. Please login again.");
        return;
      }

      const [studentsRes, attendanceRes] = await Promise.all([
        axios.get("http://localhost:5000/api/students"),
        axios.get("http://localhost:5000/api/attendance"),
      ]);

      const student = studentsRes.data.find(
        (s) => s.email === loggedInUser.email
      );

      if (!student) {
        alert("Student record not found");
        return;
      }

      const studentAttendance = attendanceRes.data.filter(
        (record) => record.studentId && record.studentId._id === student._id
      );

      const present = studentAttendance.filter(
        (record) => record.status === "Present"
      ).length;

      const absent = studentAttendance.filter(
        (record) => record.status === "Absent"
      ).length;

      const totalClasses = present + absent;

      const percentage =
        totalClasses === 0 ? 0 : Math.round((present / totalClasses) * 100);

      const uniqueCourses = [
        ...new Set(
          studentAttendance
            .filter((record) => record.courseId && record.courseId.courseName)
            .map((record) => record.courseId.courseName)
        ),
      ];

      setStudentData({
        name: student.name,
        email: student.email,
        rollNo: student.rollNo,
        department: student.department,
        className: student.classId?.className || "",
        section: student.classId?.section || "",
        courseNames: uniqueCourses,
        totalClasses,
        present,
        absent,
        percentage,
      });

      setAttendanceHistory(studentAttendance);
    } catch (error) {
      console.log(error);
      alert("Error fetching student attendance");
    }
  };

  const absentPercentage = 100 - studentData.percentage;

  const present = studentData.present;
  const total = studentData.totalClasses;

  let classesNeededFor75 = 0;
  let canBeAbsentFor75 = 0;

  if (total > 0) {
    if (studentData.percentage < 75) {
      classesNeededFor75 = Math.max(0, Math.ceil(3 * total - 4 * present));
    } else {
      canBeAbsentFor75 = Math.max(0, Math.floor((4 * present) / 3 - total));
    }
  }

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Student Panel</h2>

        <ul style={styles.menu}>
          <li>
            <Link to="/student-dashboard" style={styles.link}>
              Dashboard
            </Link>
          </li>

          <li>
            <Link to="/student-attendance" style={styles.link}>
              Attendance
            </Link>
          </li>

          <li>
            <Link
              to="/"
              style={styles.link}
              onClick={() => localStorage.removeItem("user")}
            >
              Logout
            </Link>
          </li>
        </ul>
      </aside>

      <main style={styles.main}>
        <h1 style={styles.heading}>Welcome {studentData.name || "Student"}</h1>
        <p style={styles.text}>View your attendance and academic details here.</p>

        <div style={styles.cards}>
          <div style={styles.card}>
            <h3>Student Details</h3>
            <p><strong>Name:</strong> {studentData.name}</p>
            <p><strong>Email:</strong> {studentData.email}</p>
            <p><strong>Roll No:</strong> {studentData.rollNo}</p>
            <p><strong>Department:</strong> {studentData.department}</p>
          </div>

          <div style={styles.card}>
            <h3>Class Details</h3>
            <p><strong>Class:</strong> {studentData.className || "-"}</p>
            <p><strong>Section:</strong> {studentData.section || "-"}</p>
            <p>
              <strong>Courses:</strong>{" "}
              {studentData.courseNames.length > 0
                ? studentData.courseNames.join(", ")
                : "-"}
            </p>
          </div>

          <div style={styles.card}>
            <h3>Attendance Summary</h3>
            <p><strong>Total Classes:</strong> {studentData.totalClasses}</p>
            <p><strong>Present:</strong> {studentData.present}</p>
            <p><strong>Absent:</strong> {studentData.absent}</p>
            <p><strong>Attendance %:</strong> {studentData.percentage}%</p>
          </div>
        </div>

        <div style={styles.analyticsGrid}>
          <div style={styles.analyticsCard}>
            <h3 style={styles.analyticsTitle}>Attendance Percentage</h3>

            <div
              style={{
                ...styles.circle,
                background: `conic-gradient(#2563eb 0% ${studentData.percentage}%, #e2e8f0 ${studentData.percentage}% 100%)`,
              }}
            >
              <div style={styles.circleInner}>
                <span style={styles.circleText}>{studentData.percentage}%</span>
              </div>
            </div>
          </div>

          <div style={styles.analyticsCard}>
            <h3 style={styles.analyticsTitle}>Present vs Absent</h3>

            <div style={styles.barGroup}>
              <div style={styles.barLabelRow}>
                <span>Present</span>
                <span>{studentData.present}</span>
              </div>
              <div style={styles.barBackground}>
                <div
                  style={{
                    ...styles.presentBar,
                    width: `${studentData.percentage}%`,
                  }}
                />
              </div>
            </div>

            <div style={styles.barGroup}>
              <div style={styles.barLabelRow}>
                <span>Absent</span>
                <span>{studentData.absent}</span>
              </div>
              <div style={styles.barBackground}>
                <div
                  style={{
                    ...styles.absentBar,
                    width: `${absentPercentage}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div style={styles.analyticsCard}>
            <h3 style={styles.analyticsTitle}>Quick Stats</h3>
            <div style={styles.quickStats}>
              <div style={styles.statBox}>
                <p style={styles.statNumber}>{studentData.totalClasses}</p>
                <p style={styles.statLabel}>Classes</p>
              </div>
              <div style={styles.statBox}>
                <p style={styles.statNumber}>{studentData.present}</p>
                <p style={styles.statLabel}>Present</p>
              </div>
              <div style={styles.statBox}>
                <p style={styles.statNumber}>{studentData.absent}</p>
                <p style={styles.statLabel}>Absent</p>
              </div>
            </div>
          </div>

          <div style={styles.analyticsCard}>
            <h3 style={styles.analyticsTitle}>75% Attendance Requirement</h3>

            {studentData.totalClasses === 0 ? (
              <p>No attendance data available yet.</p>
            ) : studentData.percentage < 75 ? (
              <>
                <p style={styles.warningText}>
                  Your attendance is below the required 75%.
                </p>
                <p>
                  You need to attend <strong>{classesNeededFor75}</strong> more
                  class{classesNeededFor75 !== 1 ? "es" : ""} continuously to
                  reach 75% attendance.
                </p>
              </>
            ) : studentData.percentage === 75 ? (
              <>
                <p style={styles.warningText}>
                  Your attendance is exactly at the 75% limit.
                </p>
                <p>
                  You should not miss any more classes if you want to maintain
                  the required attendance.
                </p>
              </>
            ) : canBeAbsentFor75 === 0 ? (
              <>
                <p style={styles.goodText}>
                  Your attendance is above the required 75%.
                </p>
                <p>
                  Missing even one more class may bring your attendance below
                  75%.
                </p>
              </>
            ) : (
              <>
                <p style={styles.goodText}>
                  Your attendance is above the required 75%.
                </p>
                <p>
                  You can miss <strong>{canBeAbsentFor75}</strong> more
                  class{canBeAbsentFor75 !== 1 ? "es" : ""} and still maintain
                  75% attendance.
                </p>
              </>
            )}
          </div>
        </div>

        <div style={styles.historyCard}>
          <h3 style={styles.analyticsTitle}>My Attendance History</h3>

          {attendanceHistory.length === 0 ? (
            <p>No attendance records found.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Course</th>
                  <th style={styles.th}>Class</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceHistory.map((record) => (
                  <tr key={record._id}>
                    <td style={styles.td}>{record.date}</td>
                    <td style={styles.td}>{record.courseId?.courseName || "-"}</td>
                    <td style={styles.td}>
                      {record.classId
                        ? `${record.classId.className} - ${record.classId.section}`
                        : "-"}
                    </td>
                    <td style={styles.td}>{record.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    width: "100%",
    margin: 0,
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f1f5f9",
  },

  sidebar: {
    width: "260px",
    minWidth: "260px",
    background: "#0f172a",
    color: "white",
    padding: "30px 20px",
    boxSizing: "border-box",
  },

  logo: {
    marginBottom: "30px",
    fontSize: "32px",
    fontWeight: "bold",
  },

  menu: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },

  link: {
    display: "block",
    color: "white",
    textDecoration: "none",
    padding: "12px 0",
    fontSize: "18px",
  },

  main: {
    flex: 1,
    padding: "50px",
    boxSizing: "border-box",
  },

  heading: {
    fontSize: "34px",
    marginBottom: "12px",
  },

  text: {
    color: "#475569",
    marginBottom: "30px",
    fontSize: "18px",
  },

  cards: {
    display: "flex",
    gap: "24px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },

  card: {
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    minWidth: "280px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    lineHeight: "1.8",
  },

  analyticsGrid: {
    display: "flex",
    gap: "24px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },

  analyticsCard: {
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    minWidth: "280px",
    flex: 1,
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
  },

  historyCard: {
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    overflowX: "auto",
  },

  analyticsTitle: {
    marginBottom: "20px",
    fontSize: "22px",
  },

  circle: {
    width: "170px",
    height: "170px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
  },

  circleInner: {
    width: "120px",
    height: "120px",
    borderRadius: "50%",
    background: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "inset 0 0 8px rgba(0,0,0,0.05)",
  },

  circleText: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#0f172a",
  },

  barGroup: {
    marginBottom: "20px",
  },

  barLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
    fontWeight: "bold",
    color: "#334155",
  },

  barBackground: {
    width: "100%",
    height: "16px",
    background: "#e2e8f0",
    borderRadius: "999px",
    overflow: "hidden",
  },

  presentBar: {
    height: "100%",
    background: "#2563eb",
    borderRadius: "999px",
  },

  absentBar: {
    height: "100%",
    background: "#dc2626",
    borderRadius: "999px",
  },

  quickStats: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },

  statBox: {
    flex: 1,
    minWidth: "100px",
    background: "#f8fafc",
    borderRadius: "14px",
    padding: "20px",
    textAlign: "center",
  },

  statNumber: {
    fontSize: "28px",
    fontWeight: "bold",
    margin: 0,
    color: "#0f172a",
  },

  statLabel: {
    margin: "8px 0 0 0",
    color: "#64748b",
  },

  warningText: {
    color: "#dc2626",
    fontWeight: "bold",
    marginBottom: "10px",
  },

  goodText: {
    color: "#16a34a",
    fontWeight: "bold",
    marginBottom: "10px",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "14px",
    borderBottom: "2px solid #e2e8f0",
    fontSize: "17px",
  },

  td: {
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: "16px",
  },
};

export default StudentDashboard;