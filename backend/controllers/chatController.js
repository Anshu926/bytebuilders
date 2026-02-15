const { GoogleGenerativeAI } = require("@google/generative-ai");
const db = require('../config/db');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODELS_TO_TRY = [
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-2.0-flash",
    "gemini-pro-latest"
];

async function generateWithRetry(prompt) {
    let lastError = null;

    for (const modelName of MODELS_TO_TRY) {
        console.log(`Trying model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });

        // Retry loop for a specific model
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const result = await model.generateContent(prompt);
                const response = await result.response;
                return response.text();
            } catch (error) {
                lastError = error;
                console.error(`Error with ${modelName} (Attempt ${attempt}):`, error.message);

                // Check for 429 or quota issues
                if (error.message.includes('429') || error.status === 429 || error.message.includes('Quota exceeded')) {

                    // Try to parse "retry in X.XXs" from error message
                    let waitTime = 5000 * attempt; // Default: 5s, 10s, 15s
                    const match = error.message.match(/retry in (\d+(\.\d+)?)s/);
                    if (match) {
                        waitTime = Math.ceil(parseFloat(match[1]) * 1000) + 2000; // Wait requested time + 2s buffer
                    }

                    console.log(`Rate limited. Waiting ${waitTime / 1000}s...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                    continue; // Retry same model
                }

                // If 404 (Not Found), break inner loop to try next model immediately
                if (error.message.includes('404') || error.message.includes('not found')) {
                    console.log(`Model ${modelName} not found. Switching...`);
                    break;
                }

                // For other errors, move to next model
                break;
            }
        }
    }
    throw lastError || new Error("All models failed after retries.");
}

exports.chatWithAI = async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ message: "Message is required" });
    }

    try {
        // 1. Fetch Context Data (Patients & Scans)
        const [patients] = await db.query('SELECT * FROM patients');
        const [scans] = await db.query('SELECT * FROM scans');

        // Create a structured context object
        const dataContext = patients.map(p => {
            // Sort scans chronologically (Oldest -> Newest) for better evolution analysis
            const patientScans = scans
                .filter(s => s.patient_id === p.id)
                .sort((a, b) => new Date(a.scan_date) - new Date(b.scan_date))
                .map(s => ({
                    date: new Date(s.scan_date).toLocaleDateString(),
                    diagnosis: s.prediction,
                    confidence: s.confidence + "%",
                    scan_id: s.id
                }));

            return {
                id: p.id,
                name: p.name,
                age: p.age,
                scans: patientScans
            };
        });

        const contextString = JSON.stringify(dataContext, null, 2);

        // 2. Construct Prompt
        const prompt = `
        You are a smart medical assistant for "NeuroScan AI".
        You have access to patient data (JSON).
        Patient Data: ${contextString}

        **Instructions:**
        1. **Compare Scans**: If a patient has multiple scans, analyze the **chronological progression**.
           - Did the tumor type change?
           - Did confidence increase or decrease?
           - Mention specific dates.
        2. **Formatting**:
           - Use **Markdown tables** for data comparison. Ensure strict markdown syntax (newlines between rows).
           - Use **Bullet points** for summaries.
           - Be professional but friendly and reassuring.
        3. **Question**: "${message}"
        `;

        // 3. Generate Content with Retry/Fallback
        const replyText = await generateWithRetry(prompt);

        res.json({ reply: replyText });

    } catch (error) {
        console.error("Error in AI Chat:", error);
        res.status(500).json({
            message: "Error processing chat request",
            error: error.message,
            suggestion: "Please try again in a few moments."
        });
    }
};
