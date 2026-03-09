import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import Loader from "../components/Loader";
function Reports() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedStudent, setSelectedStudent] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedClass, setSelectedClass] = useState("All");

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/attendance");
      setAttendance(res.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Error fetching attendance");
      setLoading(false);
    }
  };

  const studentOptions = useMemo(() => {
    const seen = new Set();
    return attendance.filter((record) => {
      if (!record.studentId || seen.has(record.studentId._id)) return false;
      seen.add(record.studentId._id);
      return true;
    });
  }, [attendance]);

  const courseOptions = useMemo(() => {
    const seen = new Set();
    return attendance.filter((record) => {
      if (!record.courseId || seen.has(record.courseId._id)) return false;
      seen.add(record.courseId._id);
      return true;
    });
  }, [attendance]);

  const classOptions = useMemo(() => {
    const seen = new Set();
    return attendance.filter((record) => {
      if (!record.classId || seen.has(record.classId._id)) return false;
      seen.add(record.classId._id);
      return true;
    });
  }, [attendance]);

  const filteredAttendance = useMemo(() => {
    let data = [...attendance];

    if (selectedDate) {
      data = data.filter((record) => record.date === selectedDate);
    }

    if (selectedStatus !== "All") {
      data = data.filter((record) => record.status === selectedStatus);
    }

    if (selectedStudent !== "All") {
      data = data.filter(
        (record) => record.studentId && record.studentId._id === selectedStudent
      );
    }

    if (selectedCourse !== "All") {
      data = data.filter(
        (record) => record.courseId && record.courseId._id === selectedCourse
      );
    }

    if (selectedClass !== "All") {
      data = data.filter(
        (record) => record.classId && record.classId._id === selectedClass
      );
    }

    return data;
  }, [
    attendance,
    selectedDate,
    selectedStatus,
    selectedStudent,
    selectedCourse,
    selectedClass,
  ]);

  const exportToExcel = () => {
    const exportData = filteredAttendance.map((record) => ({
      RollNo: record.studentId?.rollNo || "",
      StudentName: record.studentId?.name || "",
      Course: record.courseId?.courseName || "",
      CourseCode: record.courseId?.courseCode || "",
      Class: record.classId?.className || "",
      Section: record.classId?.section || "",
      Date: record.date || "",
      Status: record.status || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance Report");
    XLSX.writeFile(workbook, "attendance-report.xlsx");
  };

  const clearFilters = () => {
    setSelectedDate("");
    setSelectedStatus("All");
    setSelectedStudent("All");
    setSelectedCourse("All");
    setSelectedClass("All");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Attendance Reports</h1>
      <p style={styles.subtext}>
        View and export attendance records with filters.
      </p>

      <div style={styles.filterBox}>
        <div style={styles.filterItem}>
          <label style={styles.label}>Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={styles.input}
          />
        </div>

        <div style={styles.filterItem}>
          <label style={styles.label}>Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={styles.input}
          >
            <option value="All">All</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
          </select>
        </div>

        <div style={styles.filterItem}>
          <label style={styles.label}>Student</label>
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            style={styles.input}
          >
            <option value="All">All Students</option>
            {studentOptions.map((record) => (
              <option key={record.studentId._id} value={record.studentId._id}>
                {record.studentId.name} ({record.studentId.rollNo})
              </option>
            ))}
          </select>
        </div>

        <div style={styles.filterItem}>
          <label style={styles.label}>Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            style={styles.input}
          >
            <option value="All">All Courses</option>
            {courseOptions.map((record) => (
              <option key={record.courseId._id} value={record.courseId._id}>
                {record.courseId.courseName} ({record.courseId.courseCode})
              </option>
            ))}
          </select>
        </div>

        <div style={styles.filterItem}>
          <label style={styles.label}>Class</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            style={styles.input}
          >
            <option value="All">All Classes</option>
            {classOptions.map((record) => (
              <option key={record.classId._id} value={record.classId._id}>
                {record.classId.className} - {record.classId.section}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={styles.buttonRow}>
        <button style={styles.clearButton} onClick={clearFilters}>
          Clear Filters
        </button>

        <button style={styles.exportButton} onClick={exportToExcel}>
          Export Excel
        </button>
      </div>

      <div style={styles.tableContainer}>
        {loading ? (
          <Loader/>
        ) : filteredAttendance.length === 0 ? (
          <p>No attendance records found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Roll No</th>
                <th style={styles.th}>Student</th>
                <th style={styles.th}>Course</th>
                <th style={styles.th}>Class</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendance.map((record) => (
                <tr key={record._id}>
                  <td style={styles.td}>{record.studentId?.rollNo}</td>
                  <td style={styles.td}>{record.studentId?.name}</td>
                  <td style={styles.td}>
                    {record.courseId?.courseName || "-"}
                  </td>
                  <td style={styles.td}>
                    {record.classId
                      ? `${record.classId.className} - ${record.classId.section}`
                      : "-"}
                  </td>
                  <td style={styles.td}>{record.date}</td>
                  <td style={styles.td}>{record.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "40px",
    fontFamily: "Arial, sans-serif",
    background: "#f1f5f9",
    minHeight: "100vh",
  },

  heading: {
    fontSize: "34px",
    marginBottom: "10px",
  },

  subtext: {
    fontSize: "18px",
    color: "#475569",
    marginBottom: "25px",
  },

  filterBox: {
    background: "white",
    borderRadius: "18px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    alignItems: "end",
  },

  filterItem: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    fontSize: "15px",
    fontWeight: "bold",
    color: "#0f172a",
  },

  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    fontSize: "15px",
    minWidth: "180px",
  },

  buttonRow: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  },

  clearButton: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#475569",
    color: "white",
    fontSize: "15px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  exportButton: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#16a34a",
    color: "white",
    fontSize: "15px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  tableContainer: {
    background: "white",
    borderRadius: "18px",
    padding: "25px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    overflowX: "auto",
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

export default Reports;