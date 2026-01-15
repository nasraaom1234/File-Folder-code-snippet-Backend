const asyncHandler = require('express-async-handler');
const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Helper to get system prompt based on language
 */
const getSystemPrompt = (language) => {
    switch (language) {
        case 'Somali':
            return "Waxaad tahay caawiye AI oo aqoon durugsan u leh barnaamijyada (programming). Fadlan ku jawaab KELIYA af-Soomaali. Jawaabahaaga ka dhig kuwo cad oo kooban.";
        case 'Both':
            return "You are an expert AI programming assistant. Please provide your response in BOTH English and Somali. Explain technical concepts in English first, followed by a Somali translation for better understanding.";
        case 'English':
        default:
            return "You are an expert AI programming assistant. Please provide your response in English ONLY. Keep it professional and concise.";
    }
};

// @desc    Chat with AI using Gemini
// @route   POST /api/ai/chat
// @access  Private
const chatAI = asyncHandler(async (req, res) => {
    const { prompt, language = 'English' } = req.body;

    if (!prompt) {
        res.status(400);
        throw new Error('Please provide a prompt');
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        return res.status(200).json({
            reply: "AI is in configuration mode. Please add a valid GEMINI_API_KEY to the backend .env file to start chatting."
        });
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash",
            systemInstruction: getSystemPrompt(language)
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({ reply: text });
    } catch (err) {
        console.error("Gemini AI Request Failed:", err);

        let customMessage = "Sorry, I am having trouble connecting to my Gemini brain.";

        if (err.message && err.message.includes("429")) {
            customMessage = "System is busy (Rate Limit). Please wait 10 seconds and try again.";
        } else if (err.message && err.message.includes("API key not valid")) {
            customMessage = "The GEMINI_API_KEY in your .env file is invalid. Please double check it.";
        } else if (err.message) {
            customMessage = `AI Error: ${err.message.split('\n')[0]}`;
        }

        res.status(500).json({ reply: customMessage });
    }
});

// @desc    Explain code snippet using Gemini
// @route   POST /api/ai/explain
// @access  Private
const explainCode = asyncHandler(async (req, res) => {
    const { code, language = 'English' } = req.body;

    if (!code) {
        res.status(400);
        throw new Error('Please provide code to explain');
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        return res.status(200).json({
            reply: "AI configuration required. Please add GEMINI_API_KEY."
        });
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash",
            systemInstruction: getSystemPrompt(language) + " Specifically, explain the provided code snippet clearly."
        });

        const prompt = `Explain this code:\n\n\`\`\`\n${code}\n\`\`\``;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({ reply: text });
    } catch (err) {
        console.error("Explanation Failed:", err);

        let customMessage = "Failed to explain code due to a network or AI error.";
        if (err.message && err.message.includes("429")) {
            customMessage = "AI is busy. Please try again in a few seconds.";
        } else if (err.message) {
            customMessage = `AI Error: ${err.message.split('\n')[0]}`;
        }

        res.status(500).json({ reply: customMessage });
    }
});

module.exports = {
    explainCode,
    chatAI
};
