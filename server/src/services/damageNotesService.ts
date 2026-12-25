import { GoogleGenAI } from '@google/genai';
import { CATEGORIES, PRIORITIES } from '../validators/repairsValidators';

type Classification = { category: string; priority: string };

const MODEL = 'gemini-3.5-flash-lite';
const TEN_SECONDS = 10 * 1000;

const INSTRUCTIONS = `You sort damage notes about school laptops into one category and one priority.
If a note has more than one problem, use the most serious one.

Categories:
- screen: cracks, lines, flickering, no picture
- keyboard: missing, stuck or dead keys
- battery: drains fast, will not turn on
- charging: charger or charging port problems
- case: writing on the laptop, hinge, lid or body damage
- software: updates, errors, wifi
- other: anything else

Priorities:
- high: cannot be used or is not safe. Examples: broken screen, 10 or more missing or dead keys, writing all over it, will not charge, will not turn on
- medium: works, but something important is broken. Examples: 5 to 9 missing keys, a screen crack described as very small
- low: cosmetic or minor. Example: 1 to 4 missing keys

If a note mentions a screen crack without saying it is small, use high.`;

const RESPONSE_SCHEMA = {
    type: 'object',
    properties: {
        category: { type: 'string', enum: CATEGORIES },
        priority: { type: 'string', enum: PRIORITIES }
    },
    required: ['category', 'priority']
};

export async function classifyDamageNote(damageNote: string): Promise<Classification | null> {
    const { GEMINI_API_KEY } = process.env;
    if (!GEMINI_API_KEY) {
        return null;
    }

    try {
        const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
        const interaction = await ai.interactions.create(
            {
                model: MODEL,
                system_instruction: INSTRUCTIONS,
                input: damageNote,
                response_format: { type: 'text', mime_type: 'application/json', schema: RESPONSE_SCHEMA },
                store: false
            },
            { timeout_ms: TEN_SECONDS, retries: { strategy: 'none' } }
        );

        const { category, priority } = JSON.parse(interaction.output_text ?? '');
        if (!CATEGORIES.includes(category) || !PRIORITIES.includes(priority)) {
            return null;
        }
        return { category, priority };
    } catch (error) {
        console.error('Could not sort the damage note:', (error as Error).message);
        return null;
    }
}
