import React, { useEffect, useState } from "react";
import axios from "axios";
import Loader from "../components/Loader";
function StudentList() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    rollNo: "",
    department: "",
    email: "",
    classId: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    rollNo: "",
    department: "",
    email: "",
    classId: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, classesRes] = await Promise.all([
        axios.get("http://localhost:5000/api/students"),
        axios.get("http://localhost:5000/api/classes"),
      ]);

      setStudents(studentsRes.data);
      setClasses(classesRes.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Error fetching student data");
      setLoading(false);
    }
  };

  const handleAddChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.rollNo ||
      !formData.department ||
      !formData.email ||
      !formData.classId
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/students", formData);
      alert("Student added successfully");

      setFormData({
        name: "",
        rollNo: "",
        department: "",
        email: "",
        classId: "",
      });

      setShowForm(false);
      fetchData();
    } catch (error) {
      console.log(error);
      alert("Error adding student");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/students/${id}`);
      alert("Student deleted successfully");
      fetchData();
    } catch (error) {
      console.log(error);
      alert("Error deleting student");
    }
  };

  const handleEditClick = (student) => {
    setEditingStudentId(student._id);
    setEditForm({
      name: student.name,
      rollNo: student.rollNo,
      department: student.department,
      email: student.email,
      classId: student.classId?._id || "",
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/students/${id}`, editForm);
      alert("Student updated successfully");
      setEditingStudentId(null);
      fetchData();
    } catch (error) {
      console.log(error);
      alert("Error updating student");
    }
  };

  const handleCancel = () => {
    setEditingStudentId(null);
  };

  const getCourseNameByClassId = (classId) => {
    const selectedClass = classes.find((cls) => cls._id === classId);
    return selectedClass?.courseId?.courseName || "";
  };

  const filteredStudents = students.filter((student) => {
    const name = student.name?.toLowerCase() || "";
    const rollNo = student.rollNo?.toLowerCase() || "";
    const department = student.department?.toLowerCase() || "";
    const search = searchTerm.toLowerCase();

    return (
      name.includes(search) ||
      rollNo.includes(search) ||
      department.includes(search)
    );
  });

  return (
    
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.heading}>Student List</h1>
          <p style={styles.subtext}>
            View, search, add, edit, and delete registered students.
          </p>
        </div>
    
        <button
          style={styles.addButton}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "Add Student"}
        </button>
      </div>

      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formHeading}>Add New Student</h2>

          <form onSubmit={handleAddStudent} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleAddChange}
                placeholder="Enter student name"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Roll No</label>
              <input
                type="text"
                name="rollNo"
                value={formData.rollNo}
                onChange={handleAddChange}
                placeholder="Enter roll number"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleAddChange}
                placeholder="Enter department"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleAddChange}
                placeholder="Enter email"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Class</label>
              <select
                name="classId"
                value={formData.classId}
                onChange={handleAddChange}
                style={styles.input}
              >
                <option value="">Select Class</option>
                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Course</label>
              <input
                type="text"
                value={getCourseNameByClassId(formData.classId)}
                readOnly
                style={{ ...styles.input, backgroundColor: "#e2e8f0" }}
                placeholder="Course auto-filled"
              />
            </div>

            <button type="submit" style={styles.submitButton}>
              Save Student
            </button>
          </form>
        </div>
      )}

      <input
        type="text"
        placeholder="Search by name, roll number, or department..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={styles.searchInput}
      />

      <div style={styles.tableContainer}>
        {loading ? (
          <Loader />
        ) : filteredStudents.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Roll No</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Class</th>
                <th style={styles.th}>Course</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td style={styles.td}>
                    {editingStudentId === student._id ? (
                      <input
                        type="text"
                        name="rollNo"
                        value={editForm.rollNo}
                        onChange={handleEditChange}
                        style={styles.input}
                      />
                    ) : (
                      student.rollNo
                    )}
                  </td>

                  <td style={styles.td}>
                    {editingStudentId === student._id ? (
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                        style={styles.input}
                      />
                    ) : (
                      student.name
                    )}
                  </td>

                  <td style={styles.td}>
                    {editingStudentId === student._id ? (
                      <input
                        type="text"
                        name="department"
                        value={editForm.department}
                        onChange={handleEditChange}
                        style={styles.input}
                      />
                    ) : (
                      student.department
                    )}
                  </td>

                  <td style={styles.td}>
                    {editingStudentId === student._id ? (
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleEditChange}
                        style={styles.input}
                      />
                    ) : (
                      student.email
                    )}
                  </td>

                  <td style={styles.td}>
                    {editingStudentId === student._id ? (
                      <select
                        name="classId"
                        value={editForm.classId}
                        onChange={handleEditChange}
                        style={styles.input}
                      >
                        <option value="">Select Class</option>
                        {classes.map((cls) => (
                          <option key={cls._id} value={cls._id}>
                            {cls.className} - {cls.section}
                          </option>
                        ))}
                      </select>
                    ) : student.classId ? (
                      `${student.classId.className} - ${student.classId.section}`
                    ) : (
                      "-"
                    )}
                  </td>

                  <td style={styles.td}>
                    {editingStudentId === student._id
                      ? getCourseNameByClassId(editForm.classId) || "-"
                      : student.classId?.courseId?.courseName || "-"}
                  </td>

                  <td style={styles.td}>
                    {editingStudentId === student._id ? (
                      <>
                        <button
                          style={styles.saveButton}
                          onClick={() => handleUpdate(student._id)}
                        >
                          Save
                        </button>
                        <button
                          style={styles.cancelButton}
                          onClick={handleCancel}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          style={styles.editButton}
                          onClick={() => handleEditClick(student)}
                        >
                          Edit
                        </button>
                        <button
                          style={styles.deleteButton}
                          onClick={() => handleDelete(student._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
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

  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "20px",
  },

  heading: {
    fontSize: "34px",
    marginBottom: "10px",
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

  searchInput: {
    width: "350px",
    padding: "12px",
    marginBottom: "20px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    fontSize: "15px",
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
    verticalAlign: "top",
  },

  input: {
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    width: "100%",
  },

  editButton: {
    padding: "8px 14px",
    marginRight: "8px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
  },

  deleteButton: {
    padding: "8px 14px",
    border: "none",
    borderRadius: "8px",
    background: "#dc2626",
    color: "white",
    cursor: "pointer",
  },

  saveButton: {
    padding: "8px 14px",
    marginRight: "8px",
    border: "none",
    borderRadius: "8px",
    background: "#16a34a",
    color: "white",
    cursor: "pointer",
  },

  cancelButton: {
    padding: "8px 14px",
    border: "none",
    borderRadius: "8px",
    background: "#64748b",
    color: "white",
    cursor: "pointer",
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
};

export default StudentList;