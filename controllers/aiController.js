const asyncHandler = require('express-async-handler');
const OpenAI = require("openai");
const Chat = require("../models/Chat");

/**
 * Helper to get system prompt based on language and task
 */
const getSystemPrompt = (language, task = 'chat') => {
    let taskInstruction = "";
    if (task === 'explain') {
        taskInstruction = language === 'Somali' ? " Si gaar ah, u sharax barnaamijkan (code) si cad." : " Specifically, explain the provided code snippet clearly.";
    } else if (task === 'improve') {
        taskInstruction = language === 'Somali' ? " Si gaar ah, u horumari oo u hagaaji barnaamijkan (code). Diirada saar xawaaraha iyo akhriska." : " Specifically, improve and optimize the provided code snippet. Focus on best practices, performance, readability, and maintainability.";
    }

    switch (language) {
        case 'Somali':
            return `Waxaad tahay caawiye AI oo aqoon durugsan u leh barnaamijyada (programming). Fadlan ku jawaab KELIYA af-Soomaali. Jawaabahaaga ka dhig kuwo cad oo kooban.${taskInstruction}`;
        case 'Both':
            return `You are an expert AI programming assistant. Please provide your response in BOTH English and Somali. Explain technical concepts in English first, followed by a Somali translation for better understanding.${taskInstruction}`;
        case 'English':
        default:
            return `You are an expert AI programming assistant. Please provide your response in English ONLY. Keep it professional and concise.${taskInstruction}`;
    }
};

// @desc    Chat with AI using OpenAI
// @route   POST /api/ai/chat
// @access  Private
const chatAI = asyncHandler(async (req, res) => {
    const { prompt, language = 'English', chatId } = req.body;

    if (!prompt) {
        res.status(400);
        throw new Error('Please provide a prompt');
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey || apiKey === 'your_openai_api_key_here') {
        return res.status(200).json({
            reply: "AI is in configuration mode. Please add a valid OPENAI_API_KEY to start chatting."
        });
    }

    try {
        const openai = new OpenAI({ apiKey });

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: getSystemPrompt(language) },
                { role: "user", content: prompt },
            ],
        });

        const text = completion.choices[0].message.content;

        // --- Save to History ---
        let currentChat;
        if (chatId) {
            currentChat = await Chat.findById(chatId);
            if (currentChat && currentChat.user.toString() === req.user._id.toString()) {
                currentChat.messages.push({ role: 'user', content: prompt });
                currentChat.messages.push({ role: 'ai', content: text });
                await currentChat.save();
            }
        } else {
            // Create new chat session
            currentChat = await Chat.create({
                user: req.user._id,
                title: prompt.substring(0, 30) + (prompt.length > 30 ? '...' : ''),
                messages: [
                    { role: 'user', content: prompt },
                    { role: 'ai', content: text }
                ]
            });
        }

        return res.status(200).json({
            reply: text,
            chatId: currentChat._id
        });
    } catch (err) {
        console.error("OpenAI Request Failed:", err);
        res.status(500).json({ reply: "AI Error: " + (err.message || "Failed to connect") });
    }
});

// @desc    Explain code snippet using OpenAI
// @route   POST /api/ai/explain
// @access  Private
const explainCode = asyncHandler(async (req, res) => {
    const { code, language = 'English' } = req.body;

    if (!code) {
        res.status(400);
        throw new Error('Please provide code to explain');
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey || apiKey === 'your_openai_api_key_here') {
        return res.status(200).json({
            reply: "AI configuration required. Please add OPENAI_API_KEY."
        });
    }

    try {
        console.log(`Code Explanation Request - Language: ${language}`);
        const openai = new OpenAI({
            apiKey: apiKey,
        });

        const prompt = `Explain this code:\n\n\`\`\`\n${code}\n\`\`\``;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: getSystemPrompt(language, 'explain') },
                { role: "user", content: prompt },
            ],
        });

        const text = completion.choices[0].message.content;

        return res.status(200).json({ reply: text });
    } catch (err) {
        console.error("Explanation Failed:", err);

        let customMessage = "Failed to explain code due to a network or AI error.";
        if (err.status === 429) {
            customMessage = "AI is busy. Please try again in a few seconds.";
        } else if (err.message) {
            customMessage = `AI Error: ${err.message.split('\n')[0]}`;
        }

        res.status(500).json({ reply: customMessage });
    }
});

// @desc    Improve/optimize code snippet using OpenAI
// @route   POST /api/ai/improve
// @access  Private
const improveCode = asyncHandler(async (req, res) => {
    const { code, language = 'English' } = req.body;

    if (!code) {
        res.status(400);
        throw new Error('Please provide code to improve');
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey || apiKey === 'your_openai_api_key_here') {
        return res.status(200).json({
            reply: "AI configuration required. Please add OPENAI_API_KEY."
        });
    }

    try {
        console.log(`Code Improvement Request - Language: ${language}`);
        const openai = new OpenAI({
            apiKey: apiKey,
        });

        const prompt = `Improve and optimize this code. Provide the improved version with explanations of what was changed and why:\n\n\`\`\`\n${code}\n\`\`\``;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: getSystemPrompt(language, 'improve') },
                { role: "user", content: prompt },
            ],
        });

        const text = completion.choices[0].message.content;

        return res.status(200).json({ reply: text });
    } catch (err) {
        console.error("Code Improvement Failed:", err);

        let customMessage = "Failed to improve code due to a network or AI error.";
        if (err.status === 429) {
            customMessage = "AI is busy. Please try again in a few seconds.";
        } else if (err.message) {
            customMessage = `AI Error: ${err.message.split('\n')[0]}`;
        }

        res.status(500).json({ reply: customMessage });
    }
});

// @desc    Get all chat history for user
// @route   GET /api/ai/history
// @access  Private
const getChatHistory = asyncHandler(async (req, res) => {
    const chats = await Chat.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.status(200).json(chats);
});

// @desc    Get single chat session
// @route   GET /api/ai/history/:id
// @access  Private
const getChatSession = asyncHandler(async (req, res) => {
    const chat = await Chat.findById(req.params.id);
    if (!chat || chat.user.toString() !== req.user._id.toString()) {
        res.status(404);
        throw new Error('Chat not found');
    }
    res.status(200).json(chat);
});

// @desc    Delete chat session
// @route   DELETE /api/ai/history/:id
// @access  Private
const deleteChat = asyncHandler(async (req, res) => {
    const chat = await Chat.findById(req.params.id);
    if (!chat || chat.user.toString() !== req.user._id.toString()) {
        res.status(404);
        throw new Error('Chat not found');
    }
    await chat.deleteOne();
    res.status(200).json({ message: 'Chat deleted' });
});

module.exports = {
    explainCode,
    chatAI,
    improveCode,
    getChatHistory,
    getChatSession,
    deleteChat
};
