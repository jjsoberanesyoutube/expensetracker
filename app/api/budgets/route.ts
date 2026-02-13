import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const CreateBudgetSchema = z.object({
  amount: z.number().positive('El monto debe ser mayor a cero'),
  month: z.string().regex(/^\d{4}-\d{2}$/), // Format: YYYY-MM
  category: z.string().nullable().optional(),
});

// Helper function to create budget log
async function createBudgetLog(
  supabase: any,
  userId: string,
  budgetId: string | null,
  action: 'created' | 'updated' | 'deleted',
  month: string,
  oldAmount: number | null,
  newAmount: number | null
) {
  await supabase.from('budget_logs').insert([
    {
      user_id: userId,
      budget_id: budgetId,
      action,
      month,
      old_amount: oldAmount,
      new_amount: newAmount,
    },
  ]);
}

export async function GET(request: Request) {
  try {
    console.log('[API Budgets] Obteniendo presupuestos...');

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month'); // YYYY-MM
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '4');

    let query = supabase
      .from('budgets')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .eq('period', 'monthly')
      .eq('is_active', true)
      .order('start_date', { ascending: true });

    if (month) {
      const startOfMonth = `${month}-01`;
      query = query.eq('start_date', startOfMonth);
    }

    // Add pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw error;

    console.log('[API Budgets] Presupuestos obtenidos:', data?.length);

    // Calculate total
    const { data: allBudgets } = await supabase
      .from('budgets')
      .select('amount')
      .eq('user_id', user.id)
      .eq('period', 'monthly')
      .eq('is_active', true);

    const total = allBudgets?.reduce((sum, b) => sum + Number(b.amount), 0) || 0;

    return NextResponse.json({
      success: true,
      data: {
        budgets: data,
        total,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
        },
      },
    });
  } catch (error) {
    console.error('[API Budgets] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener presupuestos' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    console.log('[API Budgets] Creando presupuesto...');

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const body = await request.json();
    console.log('[API Budgets] Body:', body);

    const { amount, month, category } = CreateBudgetSchema.parse(body);

    // Calculate start and end dates
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0); // Last day of month

    const start_date = startDate.toISOString().split('T')[0];
    const end_date = endDate.toISOString().split('T')[0];

    console.log('[API Budgets] Dates:', { start_date, end_date });

    // Check if budget already exists for this month
    const { data: existingBudgets, error: searchError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('period', 'monthly')
      .eq('start_date', start_date)
      .is('category', null); // For now, only general budgets (no category filter)

    if (searchError) {
      console.error('[API Budgets] Error al buscar presupuesto existente:', searchError);
    }

    // If budget exists for this month, sum the amounts
    if (existingBudgets && existingBudgets.length > 0) {
      const existing = existingBudgets[0];
      const newAmount = Number(existing.amount) + amount;

      const { data: updated, error: updateError } = await supabase
        .from('budgets')
        .update({ amount: newAmount })
        .eq('id', existing.id)
        .select()
        .single();

      if (updateError) {
        console.error('[API Budgets] Error al actualizar:', updateError);
        throw updateError;
      }

      // Log the update
      await createBudgetLog(
        supabase,
        user.id,
        existing.id,
        'updated',
        month,
        Number(existing.amount),
        newAmount
      );

      console.log('[API Budgets] Presupuesto actualizado (suma):', updated.id);

      return NextResponse.json({
        success: true,
        data: { budget: updated },
        message: `Presupuesto actualizado. Monto anterior: $${existing.amount.toFixed(2)}, nuevo monto: $${newAmount.toFixed(2)}`,
      });
    }

    // Create new budget if doesn't exist
    const { data, error } = await supabase
      .from('budgets')
      .insert([
        {
          user_id: user.id,
          name: `Presupuesto ${month}`,
          amount,
          period: 'monthly',
          category: category || null,
          start_date,
          end_date,
          is_active: true,
          alert_threshold: 0.8,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Log the creation
    await createBudgetLog(
      supabase,
      user.id,
      data.id,
      'created',
      month,
      null,
      amount
    );

    console.log('[API Budgets] Presupuesto creado:', data.id);

    return NextResponse.json({
      success: true,
      data: { budget: data },
      message: 'Presupuesto creado exitosamente',
    });
  } catch (error) {
    console.error('[API Budgets] Error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.errors[0].message,
          details: error.errors,
        },
        { status: 400 }
      );
    }

    const errorMessage =
      error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json(
      { success: false, error: `Error al crear presupuesto: ${errorMessage}` },
      { status: 500 }
    );
  }
}
