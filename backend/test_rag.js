async function test() {
    console.log("Starting RAG Test (Final Probe)...");

    // 1. Document
    try {
        const { Document } = await import("@langchain/core/documents");
        console.log("SUCCESS: Document from @langchain/core/documents");
    } catch (e) {
        console.log("FAIL: Document from @langchain/core/documents", e.message);
    }

    // 2. MemoryVectorStore
    try {
        const { MemoryVectorStore } = await import("langchain/vectorstores/memory");
        console.log("SUCCESS: MemoryVectorStore from langchain/vectorstores/memory");
    } catch (e) {
        console.log("FAIL: MemoryVectorStore from langchain/vectorstores/memory", e.message);

        try {
            const { MemoryVectorStore } = await import("langchain");
            if (MemoryVectorStore) console.log("SUCCESS: MemoryVectorStore from langchain (main)");
            else console.log("FAIL: MemoryVectorStore from langchain (main) - Undefined");
        } catch (e2) {
            console.log("FAIL: MemoryVectorStore from langchain (main)", e2.message);
        }

        try {
            const mod = await import("@langchain/community/vectorstores/memory");
            if (mod.MemoryVectorStore) console.log("SUCCESS: MemoryVectorStore from @langchain/community/vectorstores/memory");
        } catch (e3) {
            console.log("FAIL: @langchain/community/vectorstores/memory", e3.message);
        }
    }

    // 3. Ollama
    try {
        const { Ollama, OllamaEmbeddings } = await import("@langchain/ollama");
        console.log("SUCCESS: Ollama from @langchain/ollama");
    } catch (e) {
        console.log("FAIL: Ollama from @langchain/ollama", e.message);
    }
}

test();
