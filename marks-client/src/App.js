import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import config from "./config";

function App() {
  const [studentName, setStudentName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [totalCieMarks, setTotalCieMarks] = useState("");
  const [message, setMessage] = useState(null);

  const API = config.API_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!studentName.trim() || !rollNo.trim() || !subjectName.trim() || !totalCieMarks.trim()) {
      setMessage({ type: "danger", text: "All fields are required" });
      return;
    }

    if (isNaN(totalCieMarks) || totalCieMarks < 0) {
      setMessage({ type: "danger", text: "Total CIE marks must be a valid number" });
      return;
    }

    try {
      const res = await fetch(`${API}/marks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          studentName,
          rollNo, 
          subjectName,
          totalCieMarks: Number(totalCieMarks)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setMessage({ type: "success", text: "Student marks saved successfully!" });

      // Reset form
      setStudentName("");
      setRollNo("");
      setSubjectName("");
      setTotalCieMarks("");
    } catch (err) {
      console.error(err);
      setMessage({ type: "danger", text: err.message });
    }
  };

  return (
    <div className="dark-app">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">
            <div className="dark-card">
              <div className="card-header text-center">
                <h2 className="card-title">Student CIE Marks Entry</h2>
                <p className="card-subtitle">Continuous Internal Evaluation System</p>
              </div>

              <div className="card-body">
                {message && (
                  <div className={`alert ${message.type === 'success' ? 'alert-success-dark' : 'alert-danger-dark'} mb-4`}>
                    <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2`}></i>
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="form-group mb-4">
                    <label className="form-label">
                      <i className="fas fa-user me-2"></i>Student Name
                    </label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      placeholder="Enter student full name"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group mb-4">
                    <label className="form-label">
                      <i className="fas fa-id-card me-2"></i>Roll Number
                    </label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      placeholder="Enter roll number"
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group mb-4">
                    <label className="form-label">
                      <i className="fas fa-book me-2"></i>Subject Name
                    </label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      placeholder="Enter subject name"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group mb-4">
                    <label className="form-label">
                      <i className="fas fa-trophy me-2"></i>Total CIE Marks
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="form-control dark-input"
                      placeholder="Enter total marks obtained"
                      value={totalCieMarks}
                      onChange={(e) => setTotalCieMarks(e.target.value)}
                      required
                    />
                  </div>

                  <div className="d-grid">
                    <button type="submit" className="btn btn-primary-dark btn-lg">
                      <i className="fas fa-save me-2"></i>Save Student Marks
                    </button>
                  </div>
                </form>
              </div>

              <div className="card-footer text-center">
                <p className="footer-text">
                  <i className="fas fa-copyright me-1"></i>
                  All rights reserved © 2025 CBIT-IT @shrav-jally
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
