/**
 * Helper functions to construct prompts for AI services
 */

const generateChatPrompt = (messages) => {
    // Logic to format messages for OpenAI or other LLMs
    return messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');
};

const generateCodeExplanationPrompt = (code) => {
    return `Can you please explain the following code snippet?\n\n${code}`;
};

const generateCodeRefactoringPrompt = (code) => {
    return `Can you please refactor and improve variables/logic for the following code snippet? Please provide the improved code and a brief explanation.\n\n${code}`;
};

module.exports = {
    generateChatPrompt,
    generateCodeExplanationPrompt,
    generateCodeRefactoringPrompt,
};
