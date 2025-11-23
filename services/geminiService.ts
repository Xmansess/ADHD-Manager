import { GoogleGenAI, Type } from "@google/genai";
import { Subtask } from '../types';

// FIX: Per guidelines, API key is assumed to be available in process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const breakDownTask = async (taskTitle: string): Promise<Subtask[]> => {
    try {
        // FIX: Separated system instruction from the user prompt to follow Gemini API best practices.
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: taskTitle,
            config: {
                systemInstruction: `You are an expert productivity assistant specializing in helping people with ADHD. Break this down into 3-5 small, simple, actionable steps. Each step should be very clear and easy to start. Return the steps as a JSON array of objects, where each object has a 'text' property. For example, for "Clean the kitchen", you might return [{"text": "Clear the counters"}, {"text": "Load the dishwasher"}, {"text": "Wipe down surfaces"}].`,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            text: {
                                type: Type.STRING,
                                description: 'A single, actionable sub-task.'
                            }
                        },
                        required: ['text']
                    }
                }
            }
        });
        
        const jsonString = response.text.trim();
        const subtaskTexts: { text: string }[] = JSON.parse(jsonString);

        return subtaskTexts.map((item, index) => ({
            id: `sub-${Date.now()}-${index}`,
            text: item.text,
            completed: false
        }));

    } catch (error) {
        console.error('Error breaking down task with Gemini:', error);
        // Provide a fallback or re-throw the error
        return [
            { id: 'error-1', text: 'Could not generate subtasks. Please try again.', completed: false }
        ];
    }
};
