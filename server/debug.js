// debug.js
require("dotenv").config();

const apiKey = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

console.log("🔍 Checking available models for your Key...");

fetch(url)
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      console.error("❌ API ERROR:", data.error.message);
    } else if (data.models) {
      console.log("\n✅ SUCCESS! Here are the models you can use:");
      console.log("---------------------------------------------");
      // Filter for the ones that support "generateContent"
      const chatModels = data.models.filter(m => m.supportedGenerationMethods.includes("generateContent"));
      chatModels.forEach(m => {
        // Remove the "models/" prefix so we get just the name
        console.log(`Model Name: "${m.name.replace("models/", "")}"`);
      });
      console.log("---------------------------------------------\n");
    } else {
      console.log("⚠️ Weird response:", data);
    }
  })
  .catch(err => console.error("❌ NETWORK ERROR:", err));