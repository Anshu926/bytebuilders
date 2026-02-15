// test_rag_simple.js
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

async function test() {
    console.log("Starting Simple RAG Test...");
    try {
        const { Ollama, OllamaEmbeddings } = await import("@langchain/ollama");

        const embeddings = new OllamaEmbeddings({
            model: 'nomic-embed-text',
        });

        const docs = [
            "Patient had a normal scan on 2023-01-01.",
            "Patient shows signs of fatigue.",
            "Unrelated text about weather."
        ];

        console.log("Embedding documents...");
        const docVectors = await embeddings.embedDocuments(docs);

        const question = "What is the patient history?";
        console.log(`Embedding question: ${question}`);
        const queryVector = await embeddings.embedQuery(question);

        console.log("Calculating similarity...");
        const similarities = docVectors.map((vec, index) => ({
            index,
            doc: docs[index],
            score: cosineSimilarity(queryVector, vec)
        }));

        // Sort by score desc
        similarities.sort((a, b) => b.score - a.score);

        console.log("Top matches:");
        similarities.forEach(sim => console.log(`${sim.score.toFixed(4)}: ${sim.doc}`));

        // Chat
        const model = new Ollama({
            model: "gemma3:1b",
        });

        const context = similarities.slice(0, 2).map(s => s.doc).join("\n");
        const prompt = `Context: ${context}\nQuestion: ${question}`;

        console.log("Generating response...");
        const response = await model.invoke(prompt);
        console.log("Response:", response);

    } catch (error) {
        console.error("Simple RAG Test FAILED:", error);
    }
}

test();
