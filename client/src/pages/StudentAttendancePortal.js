import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function StudentAttendancePortal() {
  const [attendance, setAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);

  const [viewType, setViewType] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [summary, setSummary] = useState({
    total: 0,
    present: 0,
    absent: 0,
    percentage: 0,
  });

  const calculateSummary = (data) => {
    const present = data.filter((a) => a.status === "Present").length;
    const absent = data.filter((a) => a.status === "Absent").length;
    const total = present + absent;
    const percentage = total === 0 ? 0 : Math.round((present / total) * 100);

    setSummary({
      total,
      present,
      absent,
      percentage,
    });
  };

  const fetchAttendance = useCallback(async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      const studentsRes = await axios.get("http://localhost:5000/api/students");
      const attendanceRes = await axios.get("http://localhost:5000/api/attendance");

      const student = studentsRes.data.find((s) => s.email === user.email);

      if (!student) {
        alert("Student record not found");
        return;
      }

      const studentAttendance = attendanceRes.data.filter(
        (record) => record.studentId && record.studentId._id === student._id
      );

      setAttendance(studentAttendance);
      setFilteredAttendance(studentAttendance);
      calculateSummary(studentAttendance);
    } catch (error) {
      console.log(error);
      alert("Error fetching attendance");
    }
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleShow = () => {
    let data = [...attendance];

    if (viewType === "monthly") {
      if (!selectedMonth || !selectedYear) {
        alert("Please select month and year");
        return;
      }

      data = data.filter((record) => {
        const date = new Date(record.date);
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = String(date.getFullYear());

        return month === selectedMonth && year === selectedYear;
      });
    }

    if (viewType === "period") {
      if (!fromDate || !toDate) {
        alert("Please select from and to dates");
        return;
      }

      data = data.filter(
        (record) => record.date >= fromDate && record.date <= toDate
      );
    }

    if (viewType === "tillnow") {
      data = attendance;
    }

    setFilteredAttendance(data);
    calculateSummary(data);
  };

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
        <h1 style={styles.heading}>Student Attendance</h1>

        <div style={styles.card}>
          <div style={styles.radioRow}>
            <label>
              <input
                type="radio"
                checked={viewType === "monthly"}
                onChange={() => setViewType("monthly")}
              />{" "}
              Monthly
            </label>

            <label>
              <input
                type="radio"
                checked={viewType === "period"}
                onChange={() => setViewType("period")}
              />{" "}
              Period
            </label>

            <label>
              <input
                type="radio"
                checked={viewType === "tillnow"}
                onChange={() => setViewType("tillnow")}
              />{" "}
              Till now
            </label>
          </div>

          {viewType === "monthly" && (
            <div style={styles.filterRow}>
              <select
                style={styles.input}
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                <option value="">Month</option>
                <option value="01">Jan</option>
                <option value="02">Feb</option>
                <option value="03">Mar</option>
                <option value="04">Apr</option>
                <option value="05">May</option>
                <option value="06">Jun</option>
                <option value="07">Jul</option>
                <option value="08">Aug</option>
                <option value="09">Sep</option>
                <option value="10">Oct</option>
                <option value="11">Nov</option>
                <option value="12">Dec</option>
              </select>

              <select
                style={styles.input}
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                <option value="">Year</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
              </select>
            </div>
          )}

          {viewType === "period" && (
            <div style={styles.filterRow}>
              <input
                type="date"
                style={styles.input}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />

              <input
                type="date"
                style={styles.input}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          )}

          <button style={styles.button} onClick={handleShow}>
            Show
          </button>
        </div>

        <div style={styles.summaryCard}>
          <h3>Attendance Summary</h3>
          <p>Total Classes: {summary.total}</p>
          <p>Present: {summary.present}</p>
          <p>Absent: {summary.absent}</p>
          <p>Attendance %: {summary.percentage}%</p>
        </div>

        <div style={styles.tableCard}>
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
              {filteredAttendance.length > 0 ? (
                filteredAttendance.map((record) => (
                  <tr key={record._id}>
                    <td style={styles.td}>{record.date}</td>
                    <td style={styles.td}>{record.courseId?.courseName || "-"}</td>
                    <td style={styles.td}>
                      {record.classId?.className || "-"} -{" "}
                      {record.classId?.section || "-"}
                    </td>
                    <td style={styles.td}>{record.status}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={styles.td} colSpan="4">
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "Arial",
    background: "#f1f5f9",
  },

  sidebar: {
    width: "250px",
    background: "#0f172a",
    color: "white",
    padding: "30px 20px",
  },

  logo: {
    marginBottom: "30px",
  },

  menu: {
    listStyle: "none",
    padding: 0,
  },

  link: {
    color: "white",
    textDecoration: "none",
    display: "block",
    padding: "12px 0",
  },

  main: {
    flex: 1,
    padding: "40px",
  },

  heading: {
    marginBottom: "20px",
  },

  card: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
  },

  radioRow: {
    display: "flex",
    gap: "20px",
    marginBottom: "20px",
  },

  filterRow: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },

  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },

  button: {
    padding: "10px 20px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },

  summaryCard: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
  },

  tableCard: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "12px",
    borderBottom: "2px solid #e2e8f0",
  },

  td: {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
  },
};

export default StudentAttendancePortal;