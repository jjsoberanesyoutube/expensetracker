import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const CreateExpenseSchema = z.object({
  expenses: z.array(
    z.object({
      description: z.string().min(1).max(200),
      amount: z.number().positive(),
      category: z.string(),
      date: z.string().optional(),
    })
  ),
});

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const { data, error, count } = await supabase
      .from('expenses')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: {
        expenses: data,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
        },
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error al obtener gastos' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    console.log('[API Expenses] Iniciando creación de gastos...');

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log('[API Expenses] Usuario no autenticado');
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    console.log('[API Expenses] Usuario autenticado:', user.email);

    const body = await request.json();
    console.log('[API Expenses] Body recibido:', JSON.stringify(body, null, 2));

    const { expenses } = CreateExpenseSchema.parse(body);
    console.log('[API Expenses] Validación exitosa. Gastos a insertar:', expenses.length);

    const expensesToInsert = expenses.map((expense) => ({
      ...expense,
      user_id: user.id,
      date: expense.date || new Date().toISOString().split('T')[0],
    }));

    console.log('[API Expenses] Datos preparados para Supabase:', JSON.stringify(expensesToInsert, null, 2));

    const { data, error } = await supabase
      .from('expenses')
      .insert(expensesToInsert)
      .select();

    if (error) {
      console.error('[API Expenses] Error de Supabase:', error);
      throw error;
    }

    console.log('[API Expenses] Gastos creados exitosamente:', data.length);

    return NextResponse.json({
      success: true,
      data: { created: data.length, expenses: data },
      message: `${data.length} gasto(s) creado(s)`,
    });
  } catch (error) {
    console.error('[API Expenses] Error capturado:', error);

    if (error instanceof z.ZodError) {
      console.error('[API Expenses] Error de validación Zod:', error.errors);
      return NextResponse.json(
        { success: false, error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    console.error('[API Expenses] Error del servidor:', errorMessage);

    return NextResponse.json(
      { success: false, error: `Error al crear gastos: ${errorMessage}` },
      { status: 500 }
    );
  }
}
