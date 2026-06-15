const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testModels() {
    const genAI = new GoogleGenerativeAI("AIzaSyCfDV2Rvs150AdNhhcq6S4EBvM4Ly7mzJA");
    const models = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-pro-latest', 'gemma-3-1b-it'];
    
    for (const m of models) {
        try {
            console.log(`Testing ${m}...`);
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Hello!");
            console.log(`[SUCCESS] ${m} -> ${result.response.text()}`);
        } catch (e) {
            console.error(`[ERROR] ${m} -> ${e.message}`);
        }
    }
}
testModels();
