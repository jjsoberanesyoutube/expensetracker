import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseExpensesWithAI } from '@/lib/gemini/parser';
import { z } from 'zod';

const RequestSchema = z.object({
  text: z.string().min(3).max(500),
});

export async function POST(request: Request) {
  try {
    console.log('[API] Iniciando procesamiento de texto...');

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log('[API] Usuario no autenticado');
      return NextResponse.json(
        { success: false, error: 'No autenticado' },
        { status: 401 }
      );
    }

    console.log('[API] Usuario autenticado:', user.email);

    const body = await request.json();
    console.log('[API] Request body:', body);

    const { text } = RequestSchema.parse(body);
    console.log('[API] Texto a procesar:', text);

    const result = await parseExpensesWithAI(text);
    console.log('[API] Resultado del parser:', result);

    return NextResponse.json(result);
  } catch (error) {
    console.error('[API] Error capturado:', error);

    if (error instanceof z.ZodError) {
      console.error('[API] Error de validación Zod:', error.errors);
      return NextResponse.json(
        { success: false, error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    console.error('[API] Error del servidor:', errorMessage);

    return NextResponse.json(
      { success: false, error: `Error del servidor: ${errorMessage}` },
      { status: 500 }
    );
  }
}
