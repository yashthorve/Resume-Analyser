import { useState } from "react";
import axios from 'axios'; 
import './App.css'; 

function App() {
  
  // --- State Management ---
  const [file, setFile] = useState(null);       
  const [message, setMessage] = useState("");   
  const [aiResult, setAiResult] = useState(""); 
  
  const [jd, setJd] = useState("");             
  const [mode, setMode] = useState("score"); 
  
  // The Loading Switch (true = show spinner, false = show button)
  const [loading, setLoading] = useState(false); 

  // --- Event Handlers ---
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setAiResult(""); 
    setMessage("");
  };

  const handleAnalyze = async () => { 
      // 1. Validation Checks
      if (!file) {
        setMessage("Please select a file first!");
        return;
      }
      
      if(mode === "match" && !jd){
        setMessage("Please paste the Job Description for matching!");
        return;
      }
    
    // 2. Prepare Data
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", mode); 
    formData.append("jobDescription", jd); 

    try {
      setLoading(true); // <--- START SPINNER
      setMessage("Analyzing...");
      setAiResult(""); 
      
      // 3. API Call
      const res = await axios.post("http://127.0.0.1:5000/analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data", 
        },
      });
      
      // 4. Handle Success
      setMessage("Done"); 
      setAiResult(res.data.aiAnalysis);
      
    } catch (error) {
      console.error(" Error:", error);
      setMessage("Failed. Check Server Console.");
    } finally {
      setLoading(false); // <--- STOP SPINNER (Happens even if error)
    }
  };

  // --- THE UI RENDER ---
  return (
    <div className="app-container">
      
      {/* --- NAVBAR --- */}
      <nav className="navbar">
        <div className="logo">🚀 ResumeAI</div>
        <div className="nav-links">
          <span 
            className={`nav-item ${mode === "score" ? "active" : ""}`} 
            onClick={() => setMode("score")}
          >
            Score Checker
          </span>
          <span 
            className={`nav-item ${mode === "match" ? "active" : ""}`} 
            onClick={() => setMode("match")}
          >
            Job Matcher
          </span>
          <span 
            className={`nav-item ${mode === "jobs" ? "active" : ""}`} 
            onClick={() => setMode("jobs")}
          >
            Career Path
          </span>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <div className="hero-section">
        <h1>Optimize Your Career</h1>
        <p>Current Mode: <strong style={{color: "var(--neon-green)"}}>{mode.toUpperCase()}</strong></p>
      </div>

      {/* --- MAIN GLASS CARD --- */}
      <div className="glass-card">
        
        {/* Conditional JD Input */}
        {mode === "match" && (
          <div className="jd-area">
            <textarea 
              placeholder="Paste the Job Description (JD) here..."
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows="5"
            />
          </div>
        )}

        {/* Upload Zone */}
        <div className="upload-zone">
          <p style={{marginBottom: "10px"}}>Upload your Resume (PDF)</p>
          <input type="file" onChange={handleFileChange} accept=".pdf"/>
        </div>

        {/* --- CONDITIONAL SPINNER vs BUTTON --- */}
        {/* IF loading is true, show Spinner. ELSE show Button */}
        {loading ? (
          <div className="loader-container">
            <div className="loader"></div>
          </div>
        ) : (
          <button className="neon-button" onClick={handleAnalyze}>
             Run Analysis
          </button>
        )}
        
        {/* Status Message */}
        <p style={{marginTop: "15px", color: "#aaa", fontSize: "0.9rem"}}>{message}</p>

      </div>

      {/* --- RESULTS DISPLAY --- */}
      {aiResult && (
        <div className="glass-card" style={{marginTop: "30px", textAlign: "left"}}>
           <h3 style={{color: "var(--neon-blue)"}}>Analysis Report</h3>
           <pre style={{whiteSpace: "pre-wrap", color: "#ddd", fontFamily: "monospace"}}>
             {aiResult}
           </pre>
        </div>
      )}

    </div>
  ); 
}

export default App;