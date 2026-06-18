// Load environment variables (API keys)
require("dotenv").config(); 

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const PDFParser = require("pdf2json"); 
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs"); 

const app = express();
const PORT = 5000;

// Middleware Setup
app.use(cors());          // Allow requests from React frontend
app.use(express.json());  // Parse JSON bodies

// --- Gemini AI Configuration ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

// --- Multer Configuration ---
// Configures memory storage to hold file buffer in RAM temporarily
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Health check route
app.get("/", (req, res) => {
    res.send("Server is awake");
});

// Main Analysis Route
app.post('/analyze', upload.single('file'), async (req, res) => {
  // 1. Validation: Ensure file exists
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  try {
    console.log("1. Parsing PDF...");
    
    // Access the file buffer from memory
    const dataBuffer = req.file.buffer;
    
    // Extract additional data sent from frontend
    const jobDescription = req.body.jobDescription;
    const mode = req.body.mode;

    console.log(`1. Processing Request Mode: ${mode}`);

    // --- PDF Parsing Logic ---
    // Wraps pdf2json in a Promise to await the extraction result
    const pdfText = await new Promise((resolve, reject) => {
        const pdfParser = new PDFParser(null, 1); 

        pdfParser.on("pdfParser_dataError", (errData) => reject(errData.parserError));
        
        pdfParser.on("pdfParser_dataReady", (pdfData) => {
            resolve(pdfParser.getRawTextContent());
        });

        pdfParser.parseBuffer(dataBuffer);
    });

    let prompt = "";

    // --- Prompt Selection Logic ---
    // Selects the appropriate AI instruction based on the user's chosen mode
    if (mode == "score") {
      // Phase 1: General Resume Review
      prompt = `Act as a strict HR Manager. Review the resume.
      1. Give a score out of 100
      2. List 3 strengths.
      3. List 3 specific weaknesses.
      Resume: "${pdfText}"`;

    } else if (mode == "match") {
      // Phase 2: JD Comparison
      prompt = `
      Act as an ATS. Compare the Resume to the Job Description (JD).
      1. Match Percentage (0-100%)
      2. List missing critical keywords.
      3. Final Verdict (Fit/Not Fit).
      Job Description: "${jobDescription}"
      Resume: "${pdfText}"`;

    } else if (mode == "jobs") {
      // Phase 3: Job Recommendations (Mock Database)
      const jobsData = JSON.parse(fs.readFileSync("./jobs.json", "utf-8"));
      
      prompt = `Act as a Career Counselor. Rank these jobs for the candidate based on their Resume
      RESUME: "${pdfText}"
      JOBS LIST: ${JSON.stringify(jobsData)}
      Output: Ranked list with match % and a short reason why they should give this priority while applying for them`;
    }

    // --- Gemini API Call ---
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const aiFeedback = response.text();
    
    // Send response back to Frontend
    res.status(200).json({
        message: "Success",
        aiAnalysis: aiFeedback 
    });

  } catch (error) {
    console.error("ERROR:", error);
    res.status(500).json({ message: "Failed", error: error.message });
  }
});

app.listen(PORT, () => {
 console.log(`Server is running on Port ${PORT}`)
});