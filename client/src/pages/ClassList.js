import React, { useEffect, useState } from "react";
import axios from "axios";
import Loader from "../components/Loader";

function ClassList() {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    className: "",
    section: "",
    courseId: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [classRes, courseRes] = await Promise.all([
        axios.get("http://localhost:5000/api/classes"),
        axios.get("http://localhost:5000/api/courses"),
      ]);

      setClasses(classRes.data);
      setCourses(courseRes.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Error fetching class data");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAddClass = async (e) => {
    e.preventDefault();

    if (!formData.className || !formData.section || !formData.courseId) {
      alert("Please fill all fields");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/classes", formData);

      alert("Class added successfully");

      setFormData({
        className: "",
        section: "",
        courseId: "",
      });

      setShowForm(false);
      fetchData();
    } catch (error) {
      console.log(error);
      alert("Error adding class");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this class?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/classes/${id}`);
      alert("Class deleted successfully");
      fetchData();
    } catch (error) {
      console.log(error);
      alert("Error deleting class");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.heading}>Class List</h1>
          <p style={styles.subtext}>View and manage all classes here.</p>
        </div>

        <button
          style={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "Add Class"}
        </button>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formHeading}>Add New Class</h2>

          <form onSubmit={handleAddClass} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Class Name</label>
              <input
                type="text"
                name="className"
                value={formData.className}
                onChange={handleChange}
                placeholder="Enter class name"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Section</label>
              <input
                type="text"
                name="section"
                value={formData.section}
                onChange={handleChange}
                placeholder="Enter section"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Course</label>
              <select
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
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

            <button type="submit" style={styles.submitButton}>
              Save Class
            </button>
          </form>
        </div>
      )}

      <div style={styles.tableContainer}>
        {loading ? (
          <Loader />
        ) : classes.length > 0 ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Class Name</th>
                <th style={styles.th}>Section</th>
                <th style={styles.th}>Course</th>
                <th style={styles.th}>Course Code</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls._id}>
                  <td style={styles.td}>{cls.className}</td>
                  <td style={styles.td}>{cls.section}</td>
                  <td style={styles.td}>
                    {cls.courseId ? cls.courseId.courseName : "N/A"}
                  </td>
                  <td style={styles.td}>
                    {cls.courseId ? cls.courseId.courseCode : "N/A"}
                  </td>
                  <td style={styles.td}>
                    <button
                      style={styles.deleteButton}
                      onClick={() => handleDelete(cls._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No classes found.</p>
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
    flexWrap: "wrap",
    gap: "20px",
    alignItems: "end",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    minWidth: "220px",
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

export default ClassList;