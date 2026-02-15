require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        // For GoogleGenerativeAI SDK, we might not have a direct listModels method on the simple client.
        // But let's try to just hit a known working model text to see if the key works, 
        // or try to match the error suggestion. 
        // Actually, the SDK doesn't expose listModels directly in the high level helper often.
        // Let's try 'gemini-pro' as a fallback test.

        console.log("Testing gemini-pro...");
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Hello");
        console.log("gemini-pro works:", result.response.text());

        console.log("Testing gemini-1.5-flash...");
        const modelFlash = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const resultFlash = await modelFlash.generateContent("Hello");
        console.log("gemini-1.5-flash works:", resultFlash.response.text());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

listModels();
