import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const UpdateBudgetSchema = z.object({
  amount: z.number().positive('El monto debe ser mayor a cero'),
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

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[API Budget] Actualizando presupuesto:', id);

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    // Get current budget to log old amount
    const { data: current } = await supabase
      .from('budgets')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (!current) {
      return NextResponse.json(
        { success: false, error: 'Presupuesto no encontrado' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { amount } = UpdateBudgetSchema.parse(body);

    const { data, error } = await supabase
      .from('budgets')
      .update({ amount })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    // Log the update
    const month = current.start_date.substring(0, 7);
    await createBudgetLog(
      supabase,
      user.id,
      id,
      'updated',
      month,
      Number(current.amount),
      amount
    );

    console.log('[API Budget] Presupuesto actualizado');

    return NextResponse.json({
      success: true,
      data: { budget: data },
      message: 'Presupuesto actualizado exitosamente',
    });
  } catch (error) {
    console.error('[API Budget] Error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Error al actualizar presupuesto' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[API Budget] Eliminando presupuesto:', id);

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    // Get current budget to log before deleting
    const { data: current } = await supabase
      .from('budgets')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (!current) {
      return NextResponse.json(
        { success: false, error: 'Presupuesto no encontrado' },
        { status: 404 }
      );
    }

    // Log the deletion BEFORE deleting
    const month = current.start_date.substring(0, 7);
    await createBudgetLog(
      supabase,
      user.id,
      id,
      'deleted',
      month,
      Number(current.amount),
      null
    );

    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;

    console.log('[API Budget] Presupuesto eliminado');

    return NextResponse.json({
      success: true,
      message: 'Presupuesto eliminado exitosamente',
    });
  } catch (error) {
    console.error('[API Budget] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Error al eliminar presupuesto' },
      { status: 500 }
    );
  }
}
