import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard, Quiz, QuestionType } from '../types';

const studyContentSchema = {
    type: Type.OBJECT,
    properties: {
        flashcards: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    front: { type: Type.STRING, description: "The question or term for the front of the flashcard." },
                    back: { type: Type.STRING, description: "The answer or definition for the back of the flashcard." },
                },
                required: ['front', 'back'],
            }
        },
        quiz: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING, description: "The title of the quiz." },
                questions: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING, description: "A unique identifier for the question (e.g., 'q1')." },
                            type: { type: Type.STRING, enum: Object.values(QuestionType), description: "The type of question." },
                            question: { type: Type.STRING, description: "The question text itself. For fill-in-the-blank, use '___' for the blank." },
                            options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of options for multiple-choice or multi-select. For fill-in-the-blank, this should be an array of possible words." },
                            answer: { type: Type.STRING, description: "The correct answer. For multi-select, this is a comma-separated string of correct options." },
                        },
                        required: ['id', 'type', 'question', 'answer'],
                    }
                }
            },
            required: ['title', 'questions'],
        },
        summary: {
            type: Type.STRING,
            description: "A concise summary of the provided text, capturing the key points."
        }
    },
    required: ['flashcards', 'quiz', 'summary'],
};

const getPrompt = (title: string, text: string) => `
Based on the following text about "${title}", generate a comprehensive set of flashcards, a quiz, and a concise summary.

The flashcards should cover all key concepts, terms, and important information.
The quiz should have a variety of question types (multiple-choice, true/false, fill-in-the-blank, multi-select) and test understanding of the material.
The summary should be a few paragraphs long and capture the main ideas and important details of the text.
For multi-select answers, provide the correct options as a comma-separated string.
For fill-in-the-blank, provide the sentence with a '___' placeholder.

Return the result as a single JSON object with "flashcards", "quiz", and "summary" properties, matching the provided schema.

Text:
${text}
`;

const processQuizResponse = (quiz: any): Quiz => {
    return {
        ...quiz,
        questions: quiz.questions.map((q: any) =>
            q.type === QuestionType.MULTI_SELECT && typeof q.answer === 'string'
                ? { ...q, answer: q.answer.split(',').map((s: string) => s.trim()) }
                : q
        )
    };
}

export const generateStudyContent = async (
    text: string, 
    title: string,
): Promise<{ flashcards: Flashcard[], quiz: Quiz, summary: string }> => {
    const prompt = getPrompt(title, text);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const model = 'gemini-2.5-pro';
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: studyContentSchema,
            }
        });
        const jsonResponse = JSON.parse(response.text);

        if (jsonResponse.flashcards && jsonResponse.quiz && jsonResponse.summary) {
            return {
                flashcards: jsonResponse.flashcards,
                quiz: processQuizResponse(jsonResponse.quiz),
                summary: jsonResponse.summary,
            };
        } else {
            throw new Error("Invalid response structure from API.");
        }

    } catch (e) {
        console.error("Error generating content:", e);
        if (e instanceof Error) {
             if (e.message.includes('API key') || e.message.includes('401')) {
                throw new Error("An API key error occurred. Please try again later.");
            }
        }
        throw new Error("Failed to generate content. The AI might be busy. Please try again.");
    }
};