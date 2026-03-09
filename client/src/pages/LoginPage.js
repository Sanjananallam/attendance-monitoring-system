import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const navigate = useNavigate();

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });

    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 2500);
  };

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email: email.trim().toLowerCase(),
        password: password.trim(),
        role: role.trim().toLowerCase(),
      });

      localStorage.setItem("user", JSON.stringify(res.data.user));

      showToast("Login successful!", "success");

      setTimeout(() => {
        if (role === "employee") {
          navigate("/employee-dashboard");
        } else {
          navigate("/student-dashboard");
        }
      }, 1800);
    } catch (error) {
      showToast(error.response?.data?.message || "Login failed!", "error");
    }
  };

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

      <div style={styles.card}>
        <h1 style={styles.title}>Attendance Monitoring System</h1>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={styles.input}
        >
          <option value="employee">Employee</option>
          <option value="student">Student</option>
        </select>

        <input
          type="email"
          placeholder="Email"
          style={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          style={styles.input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button style={styles.button} onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg,#0f172a,#1e3a8a)",
    fontFamily: "Arial, sans-serif",
    position: "relative",
  },

  card: {
    background: "white",
    padding: "30px",
    borderRadius: "15px",
    width: "350px",
    textAlign: "center",
    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
  },

  title: {
    marginBottom: "20px",
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
  },

  button: {
    width: "100%",
    padding: "12px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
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

export default LoginPage;