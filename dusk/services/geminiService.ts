import { Flashcard, Quiz, QuestionType } from '../types';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'google/gemini-2.5-flash-lite';

const questionTypeEnum = Object.values(QuestionType);

const studyContentSchema = {
    type: 'object',
    properties: {
        flashcards: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    front: { type: 'string', description: 'The question or term for the front of the flashcard.' },
                    back: { type: 'string', description: 'The answer or definition for the back of the flashcard.' },
                },
                required: ['front', 'back'],
            },
        },
        quiz: {
            type: 'object',
            properties: {
                title: { type: 'string', description: 'The title of the quiz.' },
                questions: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'string', description: "A unique identifier for the question (e.g., 'q1')." },
                            type: { type: 'string', enum: questionTypeEnum, description: 'The type of question.' },
                            question: { type: 'string', description: "The question text itself. For fill-in-the-blank, use '___' for the blank." },
                            options: { type: 'array', items: { type: 'string' }, description: 'An array of options for multiple-choice or multi-select. For fill-in-the-blank, this should be an array of possible words.' },
                            answer: {
                                anyOf: [
                                    { type: 'string', description: 'The correct answer. For multi-select, this is a comma-separated string of correct options.' },
                                    { type: 'array', items: { type: 'string' }, description: 'An array of correct answers for multi-select questions.' }
                                ],
                            },
                        },
                        required: ['id', 'type', 'question', 'answer'],
                    },
                },
            },
            required: ['title', 'questions'],
        },
        summary: {
            type: 'string',
            description: 'A concise summary of the provided text, capturing the key points.',
        },
    },
    required: ['flashcards', 'quiz', 'summary'],
} as const;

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
};

export const generateStudyContent = async (
    text: string,
    title: string,
    apiKey: string,
): Promise<{ flashcards: Flashcard[], quiz: Quiz, summary: string }> => {
    const prompt = getPrompt(title, text);

    try {
        if (!apiKey?.trim()) {
            throw new Error('Missing OpenRouter API key. Please enter your OpenRouter key before generating content.');
        }

        const response = await fetch(OPENROUTER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey.trim()}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Dusk Study Generator',
            },
            body: JSON.stringify({
                model: OPENROUTER_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: 'You create study materials (flashcards, quizzes, and summaries) in valid JSON matching the provided schema.',
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                response_format: {
                    type: 'json_schema',
                    json_schema: {
                        name: 'study_content',
                        schema: studyContentSchema,
                    },
                },
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Failed to generate content. The AI might be busy. Please try again.';

            if (response.status === 401 || response.status === 403) {
                errorMessage = 'An API key error occurred. Please verify your OpenRouter key.';
            } else {
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson?.error?.message || errorJson?.message || errorMessage;
                } catch {
                    // Ignore JSON parse errors and fall back to the default message
                }
            }

            throw new Error(errorMessage);
        }

        const data = await response.json();
        const message = data?.choices?.[0]?.message;
        const content = normalizeContent(message?.content);

        if (!content) {
            throw new Error('Failed to generate content. The AI response was empty.');
        }

        let jsonResponse;
        try {
            jsonResponse = typeof content === 'string' ? JSON.parse(content) : content;
        } catch (parseError) {
            console.error('Failed to parse AI response:', parseError, content);
            throw new Error('Invalid response structure from API.');
        }

        if (jsonResponse.flashcards && jsonResponse.quiz && jsonResponse.summary) {
            return {
                flashcards: jsonResponse.flashcards,
                quiz: processQuizResponse(jsonResponse.quiz),
                summary: jsonResponse.summary,
            };
        } else {
            throw new Error('Invalid response structure from API.');
        }

    } catch (e) {
        console.error('Error generating content:', e);
        if (e instanceof Error) {
             if (e.message.includes('API key') || e.message.includes('401')) {
                throw new Error('An API key error occurred. Please verify your OpenRouter key and try again.');
            }
        }
        throw new Error('Failed to generate content. The AI might be busy. Please try again.');
    }
};

function normalizeContent(content: any): string | null {
    if (!content) {
        return null;
    }

    if (typeof content === 'string') {
        return content.trim();
    }

    if (Array.isArray(content)) {
        const joined = content
            .map((part) => {
                if (typeof part === 'string') {
                    return part;
                }
                if (part && typeof part === 'object') {
                    if (part.type === 'json' && part.json) {
                        return JSON.stringify(part.json);
                    }
                    if (part.type === 'json_schema' && part.json) {
                        return JSON.stringify(part.json);
                    }
                    if (typeof part.text === 'string') {
                        return part.text;
                    }
                    if (typeof part.content === 'string') {
                        return part.content;
                    }
                    if (typeof part.data === 'string') {
                        return part.data;
                    }
                }
                return '';
            })
            .join('')
            .trim();

        return joined || null;
    }

    if (typeof content === 'object') {
        if (content.type === 'json' && content.json) {
            return JSON.stringify(content.json);
        }
        if (content.type === 'json_schema' && content.json) {
            return JSON.stringify(content.json);
        }
        if (typeof content.text === 'string') {
            return content.text.trim();
        }
        if (typeof content.content === 'string') {
            return content.content.trim();
        }
    }

    return null;
}
