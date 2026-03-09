import React, { useEffect, useState } from "react";
import axios from "axios";
import Loader from "../components/Loader";

function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    courseName: "",
    courseCode: "",
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/courses");
      setCourses(res.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Error fetching courses");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();

    if (!formData.courseName || !formData.courseCode) {
      alert("Please fill all fields");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/courses", formData);

      alert("Course added successfully");

      setFormData({
        courseName: "",
        courseCode: "",
      });

      setShowForm(false);
      fetchCourses();
    } catch (error) {
      console.log(error);
      alert("Error adding course");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/courses/${id}`);
      alert("Course deleted successfully");
      fetchCourses();
    } catch (error) {
      console.log(error);
      alert("Error deleting course");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.heading}>Course List</h1>
          <p style={styles.subtext}>View and manage all courses here.</p>
        </div>

        <button
          style={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "Add Course"}
        </button>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formHeading}>Add New Course</h2>

          <form onSubmit={handleAddCourse} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Course Name</label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleChange}
                placeholder="Enter course name"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Course Code</label>
              <input
                type="text"
                name="courseCode"
                value={formData.courseCode}
                onChange={handleChange}
                placeholder="Enter course code"
                style={styles.input}
              />
            </div>

            <button type="submit" style={styles.submitButton}>
              Save Course
            </button>
          </form>
        </div>
      )}

      <div style={styles.tableContainer}>
        {loading ? (
          <Loader />
        ) : courses.length > 0 ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Course Name</th>
                <th style={styles.th}>Course Code</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td style={styles.td}>{course.courseName}</td>
                  <td style={styles.td}>{course.courseCode}</td>
                  <td style={styles.td}>
                    <button
                      style={styles.deleteButton}
                      onClick={() => handleDelete(course._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No courses found.</p>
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
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "25px",
  },
  heading: {
    fontSize: "34px",
    marginBottom: "8px",
  },
  subtext: {
    fontSize: "18px",
    color: "#475569",
  },
  addButton: {
    padding: "12px 22px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "15px",
  },
  formCard: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "25px",
    marginBottom: "25px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
  },
  formHeading: {
    marginBottom: "20px",
    fontSize: "24px",
  },
  form: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    alignItems: "end",
  },
  formGroup: {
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
  },
  submitButton: {
    padding: "12px 22px",
    border: "none",
    borderRadius: "10px",
    background: "#16a34a",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "15px",
    height: "42px",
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
  },
  td: {
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
  },
  deleteButton: {
    padding: "8px 14px",
    border: "none",
    borderRadius: "8px",
    background: "#dc2626",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default CourseList;