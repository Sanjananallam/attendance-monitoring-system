import React from "react";

function Loader() {
  return (
    <div style={styles.wrapper}>
      <div style={styles.loader}></div>
      <p style={styles.text}>Loading...</p>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "30px",
  },

  loader: {
    width: "42px",
    height: "42px",
    border: "4px solid #e2e8f0",
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  text: {
    marginTop: "12px",
    color: "#475569",
    fontSize: "15px",
  },
};

export default Loader;