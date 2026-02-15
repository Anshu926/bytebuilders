require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const modelsToTest = [
    "gemini-2.0-flash",
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-pro-latest"
];

async function testModels() {
    console.log("Starting model availability test...");

    for (const modelName of modelsToTest) {
        console.log(`\nTesting: ${modelName}`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello, are you working?");
            const response = await result.response;
            console.log(`✅ SUCCESS: ${modelName}`);
            console.log(`Response: ${response.text().substring(0, 50)}...`);
            process.exit(0); // Exit on success
        } catch (error) {
            console.log(`❌ FAILED: ${modelName}`);
            console.log(`Error: ${error.message.substring(0, 100)}...`);

            // If explicit 429 with delay, mention it
            if (error.status === 429) {
                console.log("   -> Rate Limited (429)");
            }
        }
    }
    console.log("\nAll models failed.");
}

testModels();
