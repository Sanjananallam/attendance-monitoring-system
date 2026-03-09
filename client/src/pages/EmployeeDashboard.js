import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

function EmployeeDashboard() {
  const [employee, setEmployee] = useState({
    name: "",
    email: "",
    role: "",
  });

  const [dashboardData, setDashboardData] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalClasses: 0,
    todayPresent: 0,
  });

  const [attendanceTrend, setAttendanceTrend] = useState([]);
  const [courseWiseAttendance, setCourseWiseAttendance] = useState([]);
  const [lowAttendanceStudents, setLowAttendanceStudents] = useState([]);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const navigate = useNavigate();
  const location = useLocation();

  const getLinkStyle = (path) => {
    return location.pathname === path
      ? { ...styles.link, ...styles.activeLink }
      : styles.link;
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });

    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 2500);
  };

  const handleLogout = () => {
    showToast("Logout successful!", "success");

    setTimeout(() => {
      localStorage.removeItem("user");
      navigate("/");
    }, 1800);
  };

  const fetchDashboardData = useCallback(async () => {
    try {
      const [studentsRes, coursesRes, classesRes, attendanceRes] =
        await Promise.all([
          axios.get("http://localhost:5000/api/students"),
          axios.get("http://localhost:5000/api/courses"),
          axios.get("http://localhost:5000/api/classes"),
          axios.get("http://localhost:5000/api/attendance"),
        ]);

      const students = studentsRes.data;
      const courses = coursesRes.data;
      const classes = classesRes.data;
      const attendance = attendanceRes.data;

      const totalStudents = students.length;
      const totalCourses = courses.length;
      const totalClasses = classes.length;

      const today = new Date().toISOString().split("T")[0];

      const todayAttendance = attendance.filter(
        (record) => record.date === today && record.studentId
      );

      const uniquePresentStudents = new Set(
        todayAttendance
          .filter((record) => record.status === "Present")
          .map((record) => record.studentId._id)
      );

      const todayPresent = uniquePresentStudents.size;

      setDashboardData({
        totalStudents,
        totalCourses,
        totalClasses,
        todayPresent,
      });

      const groupedByDate = {};

      attendance.forEach((record) => {
        if (!record.date || !record.studentId) return;

        if (!groupedByDate[record.date]) {
          groupedByDate[record.date] = {
            date: record.date,
            presentSet: new Set(),
            absentSet: new Set(),
          };
        }

        if (record.status === "Present") {
          groupedByDate[record.date].presentSet.add(record.studentId._id);
        } else if (record.status === "Absent") {
          groupedByDate[record.date].absentSet.add(record.studentId._id);
        }
      });

      const trendArray = Object.values(groupedByDate)
        .map((item) => {
          const present = item.presentSet.size;
          const absent = item.absentSet.size;
          const total = present + absent;
          const percentage =
            total === 0 ? 0 : Math.round((present / total) * 100);

          return {
            date: item.date,
            present,
            absent,
            percentage,
          };
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      setAttendanceTrend(trendArray);

      const groupedByCourse = {};

      attendance.forEach((record) => {
        if (!record.courseId || !record.courseId._id) return;

        const key = record.courseId._id;

        if (!groupedByCourse[key]) {
          groupedByCourse[key] = {
            courseName: record.courseId.courseName,
            courseCode: record.courseId.courseCode,
            present: 0,
            absent: 0,
          };
        }

        if (record.status === "Present") {
          groupedByCourse[key].present += 1;
        } else if (record.status === "Absent") {
          groupedByCourse[key].absent += 1;
        }
      });

      const courseArray = Object.values(groupedByCourse).map((course) => {
        const total = course.present + course.absent;
        const percentage =
          total === 0 ? 0 : Math.round((course.present / total) * 100);

        return {
          ...course,
          percentage,
        };
      });

      setCourseWiseAttendance(courseArray);

      const groupedByStudent = {};

      attendance.forEach((record) => {
        if (!record.studentId || !record.studentId._id) return;

        const key = record.studentId._id;

        if (!groupedByStudent[key]) {
          groupedByStudent[key] = {
            name: record.studentId.name,
            rollNo: record.studentId.rollNo,
            present: 0,
            absent: 0,
          };
        }

        if (record.status === "Present") {
          groupedByStudent[key].present += 1;
        } else if (record.status === "Absent") {
          groupedByStudent[key].absent += 1;
        }
      });

      const lowAttendanceArray = Object.values(groupedByStudent)
        .map((student) => {
          const total = student.present + student.absent;
          const percentage =
            total === 0 ? 0 : Math.round((student.present / total) * 100);

          return {
            ...student,
            percentage,
          };
        })
        .filter((student) => student.percentage < 75)
        .sort((a, b) => a.percentage - b.percentage);

      setLowAttendanceStudents(lowAttendanceArray);
    } catch (error) {
      console.log(error);
      showToast("Error fetching dashboard analytics", "error");
    }
  }, []);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (user) {
      setEmployee({
        name: user.name,
        email: user.email,
        role: user.role,
      });
    }

    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div style={styles.container}>
      {toast.show && (
        <div
          style={{
            ...styles.toast,
            backgroundColor:
              toast.type === "success" ? "#22c55e" : "#ef4444",
          }}
        >
          <span>{toast.message}</span>
          <button
            style={styles.closeBtn}
            onClick={() =>
              setToast({ show: false, message: "", type: "success" })
            }
          >
            ×
          </button>
          <div
            style={{
              ...styles.progress,
              backgroundColor:
                toast.type === "success" ? "#16a34a" : "#dc2626",
            }}
          />
        </div>
      )}

      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Employee Panel</h2>

        <ul style={styles.menu}>
          <li>
            <Link
              to="/employee-dashboard"
              style={getLinkStyle("/employee-dashboard")}
            >
              Dashboard
            </Link>
          </li>

          <li>
            <Link to="/student-list" style={getLinkStyle("/student-list")}>
              Student List
            </Link>
          </li>

          <li>
            <Link to="/course-list" style={getLinkStyle("/course-list")}>
              Course List
            </Link>
          </li>

          <li>
            <Link to="/class-list" style={getLinkStyle("/class-list")}>
              Class List
            </Link>
          </li>

          

          <li>
            <Link
              to="/mark-attendance"
              style={getLinkStyle("/mark-attendance")}
            >
              Mark Attendance
            </Link>
          </li>

          <li>
            <Link to="/reports" style={getLinkStyle("/reports")}>
              Reports
            </Link>
          </li>

          <li>
            <button style={styles.logoutButton} onClick={handleLogout}>
              Logout
            </button>
          </li>
        </ul>
      </aside>

      <main style={styles.main}>
        <h1 style={styles.heading}>Welcome {employee.name || "Employee"}</h1>
        <p style={styles.text}>
          Manage students, courses, classes, attendance, and reports.
        </p>

        <div style={styles.cards}>
          <div style={styles.card}>
            <h3>Employee Details</h3>
            <p><strong>Name:</strong> {employee.name}</p>
            <p><strong>Email:</strong> {employee.email}</p>
            <p><strong>Role:</strong> {employee.role}</p>
          </div>

          <div style={styles.card}>
            <h3>Total Students</h3>
            <p>{dashboardData.totalStudents}</p>
          </div>

          <div style={styles.card}>
            <h3>Total Courses</h3>
            <p>{dashboardData.totalCourses}</p>
          </div>

          <div style={styles.card}>
            <h3>Total Classes</h3>
            <p>{dashboardData.totalClasses}</p>
          </div>

          <div style={styles.card}>
            <h3>Today Present</h3>
            <p>{dashboardData.todayPresent}</p>
          </div>
        </div>

        <div style={styles.sectionCard}>
          <h3 style={styles.sectionTitle}>Attendance Trend by Date</h3>

          {attendanceTrend.length === 0 ? (
            <p>No attendance trend data found.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Present</th>
                  <th style={styles.th}>Absent</th>
                  <th style={styles.th}>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {attendanceTrend.map((item, index) => (
                  <tr key={index}>
                    <td style={styles.td}>{item.date}</td>
                    <td style={styles.td}>{item.present}</td>
                    <td style={styles.td}>{item.absent}</td>
                    <td style={styles.td}>{item.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div style={styles.analyticsGrid}>
          <div style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>Course-wise Attendance</h3>

            {courseWiseAttendance.length === 0 ? (
              <p>No course attendance data found.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Course</th>
                    <th style={styles.th}>Code</th>
                    <th style={styles.th}>Present</th>
                    <th style={styles.th}>Absent</th>
                    <th style={styles.th}>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {courseWiseAttendance.map((course, index) => (
                    <tr key={index}>
                      <td style={styles.td}>{course.courseName}</td>
                      <td style={styles.td}>{course.courseCode}</td>
                      <td style={styles.td}>{course.present}</td>
                      <td style={styles.td}>{course.absent}</td>
                      <td style={styles.td}>{course.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>Low Attendance Students (&lt;75%)</h3>

            {lowAttendanceStudents.length === 0 ? (
              <p>No low attendance students found.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Roll No</th>
                    <th style={styles.th}>Student</th>
                    <th style={styles.th}>Present</th>
                    <th style={styles.th}>Absent</th>
                    <th style={styles.th}>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {lowAttendanceStudents.map((student, index) => (
                    <tr key={index}>
                      <td style={styles.td}>{student.rollNo}</td>
                      <td style={styles.td}>{student.name}</td>
                      <td style={styles.td}>{student.present}</td>
                      <td style={styles.td}>{student.absent}</td>
                      <td
                        style={{
                          ...styles.td,
                          color: student.percentage < 75 ? "#dc2626" : "#16a34a",
                          fontWeight: "bold",
                        }}
                      >
                        {student.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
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

  activeLink: {
    background: "#1e293b",
    borderRadius: "8px",
    paddingLeft: "12px",
    fontWeight: "bold",
  },

  logoutButton: {
    display: "block",
    width: "100%",
    textAlign: "left",
    background: "transparent",
    border: "none",
    color: "white",
    padding: "12px 0",
    fontSize: "18px",
    cursor: "pointer",
    fontFamily: "Arial, sans-serif",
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
    minWidth: "260px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    lineHeight: "1.8",
  },

  analyticsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "24px",
    marginTop: "30px",
  },

  sectionCard: {
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    overflowX: "auto",
    marginBottom: "30px",
  },

  sectionTitle: {
    marginBottom: "20px",
    fontSize: "22px",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "14px",
    borderBottom: "2px solid #e2e8f0",
    fontSize: "16px",
  },

  td: {
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: "15px",
  },

  toast: {
    position: "fixed",
    top: "20px",
    right: "20px",
    minWidth: "260px",
    color: "white",
    padding: "12px 16px 18px 16px",
    borderRadius: "8px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
    zIndex: 1000,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "14px",
    fontWeight: "500",
    overflow: "hidden",
  },

  closeBtn: {
    background: "transparent",
    border: "none",
    color: "white",
    fontSize: "16px",
    cursor: "pointer",
    marginLeft: "12px",
  },

  progress: {
    position: "absolute",
    left: 0,
    bottom: 0,
    height: "4px",
    width: "100%",
  },
};

export default EmployeeDashboard;