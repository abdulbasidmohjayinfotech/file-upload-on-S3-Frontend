// File: src/components/S3Uploader.js
import { useState, useEffect } from "react";
import axios from "axios";

export default function S3Uploader() {
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // fetch list of files from backend
  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const { data } = await axios.get("http://localhost:3000/files");
      setFiles(data);
    } catch (err) {
      console.error("Error fetching files:", err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a file first");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      setProgress(0);

      await axios.post("http://localhost:3000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total);
          setProgress(percent);
        },
      });

      setFile(null);
      await fetchFiles();
      setUploading(false);
      setProgress(0);
      alert("File uploaded successfully!");
    } catch (err) {
      console.error("Upload failed:", err);
      setUploading(false);
      alert("Upload failed");
    }
  };

  const getDownloadUrl = async (key) => {
    try {
      const { data } = await axios.get(
        `http://localhost:3000/file-url/${encodeURIComponent(key)}`
      );
      window.open(data.downloadUrl, "_blank");
    } catch (err) {
      console.error("Error getting file URL:", err);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🚀 Upload Files to S3</h2>

      {/* File input */}
      <input type="file" onChange={handleFileChange} style={styles.fileInput} />
      <br />
      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        style={styles.uploadBtn}
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>

      {/* Progress bar */}
      {uploading && (
        <div style={styles.progressWrapper}>
          <div style={{ ...styles.progressBar, width: `${progress}%` }}></div>
        </div>
      )}

      {/* File List */}
      <h3 style={{ marginTop: "20px" }}>📂 Files in S3</h3>
      <ul style={styles.fileList}>
        {files.map((f, idx) => (
          <li key={idx} style={styles.fileItem}>
            <span>{f.key}</span>
            <button
              style={styles.downloadBtn}
              onClick={() => getDownloadUrl(f.key)}
            >
              Download
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Inline CSS styles
const styles = {
  container: {
    maxWidth: "600px",
    margin: "30px auto",
    padding: "20px",
    borderRadius: "12px",
    background: "#fff",
    boxShadow: "0px 4px 20px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  title: {
    marginBottom: "20px",
    color: "#333",
  },
  fileInput: {
    marginBottom: "10px",
  },
  uploadBtn: {
    background: "#4CAF50",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    padding: "10px 20px",
    cursor: "pointer",
    fontSize: "16px",
  },
  progressWrapper: {
    width: "100%",
    background: "#eee",
    borderRadius: "5px",
    marginTop: "15px",
  },
  progressBar: {
    height: "8px",
    background: "#4CAF50",
    borderRadius: "5px",
    transition: "width 0.3s ease",
  },
  fileList: {
    listStyle: "none",
    padding: 0,
    marginTop: "15px",
    textAlign: "left",
  },
  fileItem: {
    background: "#f9f9f9",
    marginBottom: "8px",
    padding: "10px",
    borderRadius: "6px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  downloadBtn: {
    background: "#2196F3",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    padding: "5px 10px",
    cursor: "pointer",
  },
};
