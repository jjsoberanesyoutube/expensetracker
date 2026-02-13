import { z } from 'zod';
import { generateContent } from './client';
import { SYSTEM_PROMPT, buildUserPrompt } from './prompts';

const ParsedExpenseSchema = z.object({
  description: z.string().min(1).max(100),
  amount: z.number().positive(),
  category: z.enum([
    'Alimentos',
    'Transporte',
    'Compras',
    'Entretenimiento',
    'Salud',
    'Educación',
    'Servicios',
    'Hogar',
    'Ropa',
    'Otros',
  ]),
  confidence: z.number().min(0).max(1),
});

const GeminiResponseSchema = z.object({
  expenses: z.array(ParsedExpenseSchema),
  success: z.boolean(),
  error: z.string().nullable(),
});

export type ParsedExpense = z.infer<typeof ParsedExpenseSchema>;
export type GeminiResponse = z.infer<typeof GeminiResponseSchema>;

export async function parseExpensesWithAI(
  text: string
): Promise<GeminiResponse> {
  try {
    const userPrompt = buildUserPrompt(text);

    console.log('[OpenAI] Enviando request...');
    const responseText = await generateContent(SYSTEM_PROMPT, userPrompt);
    console.log('[OpenAI] Respuesta recibida:', responseText);

    // Clean the response - remove markdown code blocks if present
    let cleanedText = responseText.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const jsonData = JSON.parse(cleanedText);
    console.log('[OpenAI] JSON parseado:', jsonData);

    const validatedData = GeminiResponseSchema.parse(jsonData);
    console.log('[OpenAI] Validación exitosa');

    return validatedData;
  } catch (error) {
    console.error('[OpenAI] Error completo:', error);

    // Log más detallado según el tipo de error
    if (error instanceof z.ZodError) {
      console.error('[OpenAI] Error de validación Zod:', error.errors);
      return {
        expenses: [],
        success: false,
        error: `Error de validación: ${error.errors.map(e => e.message).join(', ')}`,
      };
    }

    if (error instanceof SyntaxError) {
      console.error('[OpenAI] Error de JSON parse');
      return {
        expenses: [],
        success: false,
        error: 'La IA devolvió un formato inválido. Intenta de nuevo.',
      };
    }

    // Error de API o red
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[OpenAI] Error de API:', errorMessage);

    return {
      expenses: [],
      success: false,
      error: `Error: ${errorMessage}`,
    };
  }
}
