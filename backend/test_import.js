(async () => {
    try { await import("@langchain/core/documents"); console.log("DOC: @langchain/core/documents OK"); } catch (e) { console.log("DOC: FAIL " + e.message); }
    try { await import("langchain/vectorstores/memory"); console.log("MEM: langchain/vectorstores/memory OK"); } catch (e) { console.log("MEM: langchain FAIL " + e.message); }
    try { await import("@langchain/community/vectorstores/memory"); console.log("MEM: @langchain/community OK"); } catch (e) { console.log("MEM: community FAIL " + e.message); }
    try { const mod = await import("langchain"); if (mod.MemoryVectorStore) console.log("MEM: langchain main export OK"); else console.log("MEM: langchain main export MISSING"); } catch (e) { console.log("MEM: langchain main FAIL " + e.message); }
})();
