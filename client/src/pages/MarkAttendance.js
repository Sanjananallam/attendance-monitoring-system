import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";

function MarkAttendance() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedClass, setSelectedClass] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      const filtered = classes.filter(
        (cls) => cls.courseId && cls.courseId._id === selectedCourse
      );
      setFilteredClasses(filtered);
    } else {
      setFilteredClasses([]);
    }

    setSelectedClass("");
    setStudents([]);
  }, [selectedCourse, classes]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [coursesRes, classesRes] = await Promise.all([
        axios.get("http://localhost:5000/api/courses"),
        axios.get("http://localhost:5000/api/classes"),
      ]);

      setCourses(coursesRes.data);
      setClasses(classesRes.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Error fetching initial data");
      setLoading(false);
    }
  };

  const fetchStudentsAndAttendance = useCallback(async () => {
    if (!selectedClass || !selectedDate) return;

    try {
      setLoading(true);

      const [studentsRes, attendanceRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/students/class/${selectedClass}`),
        axios.get(
          `http://localhost:5000/api/attendance/${selectedClass}/${selectedDate}`
        ),
      ]);

      const updatedStudents = studentsRes.data.map((student) => {
        const savedAttendance = attendanceRes.data.find(
          (record) =>
            record.studentId &&
            record.studentId._id === student._id
        );

        return {
          _id: student._id,
          name: student.name,
          rollNo: student.rollNo,
          status: savedAttendance ? savedAttendance.status : "Present",
        };
      });

      setStudents(updatedStudents);
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Error fetching students or attendance");
      setLoading(false);
    }
  }, [selectedClass, selectedDate]);

  useEffect(() => {
    fetchStudentsAndAttendance();
  }, [fetchStudentsAndAttendance]);

  const handleStatusChange = (id, value) => {
    const updatedStudents = students.map((student) =>
      student._id === id ? { ...student, status: value } : student
    );
    setStudents(updatedStudents);
  };

  const handleSubmit = async () => {
    if (!selectedCourse || !selectedClass) {
      alert("Please select course and class");
      return;
    }

    try {
      const attendanceData = students.map((student) => ({
        studentId: student._id,
        courseId: selectedCourse,
        classId: selectedClass,
        date: selectedDate,
        status: student.status,
      }));

      await axios.post("http://localhost:5000/api/attendance", attendanceData);

      alert("Attendance saved successfully");
      fetchStudentsAndAttendance();
      navigate("/employee-dashboard");
    } catch (error) {
      console.log(error);
      alert("Error saving attendance");
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Mark Attendance</h1>
      <p style={styles.subtext}>
        Mark attendance by course, class, and date.
      </p>

      <div style={styles.tableContainer}>
        <div style={styles.filterRow}>
          <div style={styles.filterItem}>
            <label style={styles.label}>Select Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.filterItem}>
            <label style={styles.label}>Select Course:</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              style={styles.input}
            >
              <option value="">Select Course</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.courseName} ({course.courseCode})
                </option>
              ))}
            </select>
          </div>

          <div style={styles.filterItem}>
            <label style={styles.label}>Select Class:</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              style={styles.input}
            >
              <option value="">Select Class</option>
              {filteredClasses.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.className} - {cls.section}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : !selectedCourse || !selectedClass ? (
          <p>Please select a course and class.</p>
        ) : students.length > 0 ? (
          <>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Roll No</th>
                  <th style={styles.th}>Student Name</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td style={styles.td}>{student.rollNo}</td>
                    <td style={styles.td}>{student.name}</td>
                    <td style={styles.td}>
                      <select
                        value={student.status}
                        onChange={(e) =>
                          handleStatusChange(student._id, e.target.value)
                        }
                        style={styles.input}
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button style={styles.button} onClick={handleSubmit}>
              Save Attendance
            </button>
          </>
        ) : (
          <p>No students found for this class.</p>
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
  tableContainer: {
    background: "white",
    borderRadius: "18px",
    padding: "25px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    overflowX: "auto",
  },
  filterRow: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },
  filterItem: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontWeight: "bold",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    minWidth: "180px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginBottom: "20px",
  },
  th: {
    textAlign: "left",
    padding: "14px",
    borderBottom: "2px solid #e2e8f0",
  },
  td: {
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
  },
  button: {
    padding: "14px 24px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "white",
    fontSize: "16px",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default MarkAttendance;