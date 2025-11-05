import { GoogleGenAI, Type } from "@google/genai";
import { Flashcard, Quiz, QuestionType, Settings } from '../types';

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
                            type: { type: Type.STRING, enum: [QuestionType.MULTIPLE_CHOICE, QuestionType.TRUE_FALSE, QuestionType.MULTI_SELECT], description: "The type of question." },
                            question: { type: Type.STRING, description: "The question text itself." },
                            options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of options for multiple-choice or multi-select." },
                            answer: { type: Type.STRING, description: "The correct answer. For multi-select, this is a comma-separated string of correct options." },
                            explanation: { type: Type.STRING, description: "A brief explanation of why the correct answer is correct." },
                        },
                        required: ['id', 'type', 'question', 'answer', 'explanation'],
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
The quiz should have a variety of question types (multiple-choice, true/false, multi-select) and test understanding of the material. For each question, provide a brief explanation for why the correct answer is correct.
The summary should be a few paragraphs long and capture the main ideas and important details of the text.
For multi-select answers, provide the correct options as a comma-separated string.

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

const handleApiResponse = (jsonResponse: any): { flashcards: Flashcard[], quiz: Quiz, summary: string } => {
    if (jsonResponse.flashcards && jsonResponse.quiz && jsonResponse.summary) {
        return {
            flashcards: jsonResponse.flashcards,
            quiz: processQuizResponse(jsonResponse.quiz),
            summary: jsonResponse.summary,
        };
    } else {
        throw new Error("Invalid response structure from API.");
    }
};

export const generateStudyContent = async (
    text: string, 
    title: string,
    settings: Settings
): Promise<{ flashcards: Flashcard[], quiz: Quiz, summary: string }> => {
    const prompt = getPrompt(title, text);

    try {
        if (settings.useOpenRouter && settings.openRouterApiKey) {
            const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
            const response = await fetch(OPENROUTER_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${settings.openRouterApiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'google/gemini-2.5-flash-lite',
                    messages: [{ role: 'user', content: prompt }],
                    response_format: { type: 'json_object' },
                }),
            });

            if (!response.ok) {
                 const errorBody = await response.text();
                 console.error("OpenRouter Error:", errorBody);
                 throw new Error(`OpenRouter request failed with status ${response.status}. See console for details.`);
            }
            const data = await response.json();
            const jsonResponse = JSON.parse(data.choices[0].message.content);
            return handleApiResponse(jsonResponse);
            
        } else {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: studyContentSchema,
                }
            });
            const jsonResponse = JSON.parse(response.text);
            return handleApiResponse(jsonResponse);
        }

    } catch (e) {
        console.error("Error generating content:", e);
        if (e instanceof Error) {
             if (e.message.includes('API key') || e.message.includes('401') || e.message.includes('403')) {
                throw new Error("An API key error occurred. Please check your key in Settings or try again later.");
            }
        }
        throw new Error("Failed to generate content. The AI might be busy. Please try again.");
    }
};
