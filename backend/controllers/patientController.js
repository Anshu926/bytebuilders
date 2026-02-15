const db = require('../config/db');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

// Helper for Cosine Similarity
function cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        magnitudeA += vecA[i] * vecA[i];
        magnitudeB += vecB[i] * vecB[i];
    }
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    return dotProduct / (magnitudeA * magnitudeB);
}

exports.createPatient = async (req, res) => {
    const { name, age } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO patients (name, age) VALUES (?, ?)',
            [name, age]
        );
        res.status(201).json({
            message: "Patient registered successfully",
            patient: { id: result.insertId, name, age }
        });
    } catch (error) {
        console.error("Error registering patient:", error);
        res.status(500).json({ message: "Error registering patient" });
    }
};

exports.addScan = async (req, res) => {
    console.log("--- addScan called ---");
    const patientId = req.params.id;
    const file = req.file;

    console.log("Patient ID:", patientId);
    console.log("File:", file);

    if (!file) {
        console.error("No file uploaded");
        return res.status(400).json({ message: "No image uploaded" });
    }

    try {
        // 1. Send image to AI Service
        console.log("Creating ReadStream for:", file.path);
        const formData = new FormData();
        formData.append('image', fs.createReadStream(file.path));

        console.log("Sending request to AI Service URL:", process.env.AI_SERVICE_URL);

        const aiResponse = await axios.post(process.env.AI_SERVICE_URL, formData, {
            headers: {
                ...formData.getHeaders()
            }
        });

        console.log("AI Service Response Status:", aiResponse.status);
        console.log("AI Service Response Data:", aiResponse.data);

        // Handle both possible response structures (if AI service returns list or object)
        const predictionData = aiResponse.data;
        const prediction = predictionData.prediction || "Unknown";
        const confidence = predictionData.confidence || "0%";

        // 2. Store in Database
        // Store relative path for frontend access
        const imagePath = `/uploads/${file.filename}`;

        console.log("Inserting into database...");
        const [result] = await db.query(
            'INSERT INTO scans (patient_id, scan_image_path, prediction, confidence) VALUES (?, ?, ?, ?)',
            [patientId, imagePath, prediction, confidence]
        );
        console.log("Database Insert ID:", result.insertId);

        res.status(201).json({
            message: "Scan processed successfully",
            scan: {
                id: result.insertId,
                patientId,
                scan_image_path: imagePath,
                prediction,
                confidence,
                created_at: new Date()
            }
        });

    } catch (error) {
        console.error("Error processing scan FULL ERROR:", error);
        if (error.response) {
            console.error("AI Service Error Data:", error.response.data);
            console.error("AI Service Error Status:", error.response.status);
        }
        res.status(500).json({ message: "Error processing scan", error: error.message });
    }
};

// NEW: RAG Suggestion Controller (Custom Vector Store Implementation)
exports.getPatientSuggestion = async (req, res) => {
    const patientId = req.params.id;
    const { currentScan } = req.body; // Expect { prediction: "...", confidence: "..." }

    if (!currentScan) {
        return res.status(400).json({ message: "Current scan data is required" });
    }

    try {
        // 1. Fetch Patient History
        const [historyRows] = await db.query(
            'SELECT * FROM scans WHERE patient_id = ? ORDER BY scan_date DESC',
            [patientId]
        );

        if (historyRows.length === 0) {
            return res.json({ suggestion: "No medical history available. Proceed with standard analysis." });
        }

        // 2. Dynamic Import @langchain/ollama
        const { Ollama, OllamaEmbeddings } = await import("@langchain/ollama");

        // 3. Prepare Documents (Strings)
        const docs = historyRows.map(scan =>
            `Date: ${new Date(scan.scan_date).toLocaleDateString()}, Diagnosis: ${scan.prediction}, Confidence: ${scan.confidence}.`
        );

        // 4. Create Embeddings
        const embeddings = new OllamaEmbeddings({
            model: 'nomic-embed-text', // Ensure this model is pulled in Ollama
        });

        const docVectors = await embeddings.embedDocuments(docs);

        const question = `Compare with previous trends given the new diagnosis: ${currentScan.prediction} with confidence ${currentScan.confidence}.`;
        const queryVector = await embeddings.embedQuery(question);

        // 5. Calculate Similarity (Custom Vector Store)
        const similarities = docVectors.map((vec, index) => ({
            index,
            doc: docs[index],
            score: cosineSimilarity(queryVector, vec)
        }));

        // Sort by score desc and take top 3
        similarities.sort((a, b) => b.score - a.score);
        const topDocs = similarities.slice(0, 3).map(s => s.doc);
        const context = topDocs.join("\n");

        // 6. Query the Model
        const model = new Ollama({
            model: "gemma3:1b", // Ensure this model is pulled
            temperature: 0.7
        });

        const prompt = `
        You are a medical AI assistant.
        Answer based ONLY on the context below and the current scan result.
        
        Context (Patient History):
        ${context}
        
        Current Scan:
        Diagnosis: ${currentScan.prediction}
        Confidence: ${currentScan.confidence}
        
        Question:
        ${question}
        
        Provide a concise, professional medical suggestion. Mention if the condition is improving, worsening, or stable based on history.
        `;

        console.log("Sending prompt to Ollama...");
        const response = await model.invoke(prompt);
        console.log("Ollama Response:", response);

        res.json({ suggestion: response });

    } catch (error) {
        console.error("Error generating suggestion:", error);
        res.status(500).json({ message: "Error generating suggestion", error: error.message });
    }
};

exports.getAllPatients = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM patients ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching patients" });
    }
};

exports.getAllScans = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT s.*, p.name as patient_name, p.age as patient_age 
            FROM scans s 
            JOIN patients p ON s.patient_id = p.id 
            ORDER BY s.scan_date DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching scans:", error);
        res.status(500).json({ message: "Error fetching reports" });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        // 1. Total Patients
        const [patientRows] = await db.query('SELECT COUNT(*) as total FROM patients');
        const totalPatients = patientRows[0].total;

        // 2. Scans by Prediction Type
        const [scanRows] = await db.query('SELECT prediction, COUNT(*) as count FROM scans GROUP BY prediction');

        const stats = {
            totalPatients,
            tumorCounts: {}
        };

        scanRows.forEach(row => {
            stats.tumorCounts[row.prediction] = row.count;
        });

        res.json(stats);
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({ message: "Error fetching dashboard stats" });
    }
};

// NEW: Get Full Patient Details
exports.getPatientDetails = async (req, res) => {
    const patientId = req.params.id;
    try {
        const [patientRows] = await db.query('SELECT * FROM patients WHERE id = ?', [patientId]);

        if (patientRows.length === 0) {
            return res.status(404).json({ message: "Patient not found" });
        }

        const patient = patientRows[0];
        const [historyRows] = await db.query(
            'SELECT * FROM scans WHERE patient_id = ? ORDER BY scan_date DESC',
            [patientId]
        );

        res.json({
            patient,
            history: historyRows
        });

    } catch (error) {
        console.error("Error fetching patient details:", error);
        res.status(500).json({ message: "Error fetching patient details" });
    }
};

// NEW: Delete Patient
exports.deletePatient = async (req, res) => {
    const patientId = req.params.id;
    try {
        // 1. Delete associated scans first (if no CASCADE set up in DB)
        await db.query('DELETE FROM scans WHERE patient_id = ?', [patientId]);

        // 2. Delete patient
        const [result] = await db.query('DELETE FROM patients WHERE id = ?', [patientId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Patient not found" });
        }

        res.json({ message: "Patient deleted successfully" });
    } catch (error) {
        console.error("Error deleting patient:", error);
        res.status(500).json({ message: "Error deleting patient" });
    }
};

// NEW: Compare Scans
const { spawn } = require('child_process');

exports.compareScans = async (req, res) => {
    const { scanId1, scanId2 } = req.body;

    if (!scanId1 || !scanId2) {
        return res.status(400).json({ message: "Two scan IDs are required." });
    }

    try {
        // Fetch file paths from DB
        const [rows] = await db.query('SELECT id, scan_image_path FROM scans WHERE id IN (?, ?)', [scanId1, scanId2]);

        if (rows.length !== 2) {
            return res.status(404).json({ message: "One or both scans not found." });
        }

        // Map IDs to paths
        const scan1 = rows.find(r => r.id === scanId1);
        const scan2 = rows.find(r => r.id === scanId2);

        // Construct absolute paths
        // stored path is like /uploads/filename.jpg
        const img1Path = path.join(__dirname, '..', scan1.scan_image_path);
        const img2Path = path.join(__dirname, '..', scan2.scan_image_path);

        const scriptPath = path.join(__dirname, '../scripts/compare_scans.py');

        // Spawn Python process
        const pythonProcess = spawn('python', [scriptPath, img1Path, img2Path]);

        let resultData = '';
        let errorData = '';

        pythonProcess.stdout.on('data', (data) => {
            resultData += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorData += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error("Python script error:", errorData);
                return res.status(500).json({ message: "Error processing image comparison.", error: errorData });
            }

            try {
                // Parse JSON output from Python
                const comparisonResults = JSON.parse(resultData);

                // Add accessible URL prefix
                const baseUrl = `/uploads/comparisons/`;
                const responseData = {
                    diff: baseUrl + comparisonResults.diff,
                    mask: baseUrl + comparisonResults.mask,
                    overlay: baseUrl + comparisonResults.overlay,
                    heatmap: baseUrl + comparisonResults.heatmap
                };

                res.json(responseData);
            } catch (err) {
                console.error("Error parsing Python output:", err, resultData);
                res.status(500).json({ message: "Failed to parse comparison results." });
            }
        });

    } catch (error) {
        console.error("Error in compareScans:", error);
        res.status(500).json({ message: "Internal server error during comparison." });
    }
};
