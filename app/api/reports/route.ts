import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    console.log('[API Reports] Obteniendo datos del reporte...');

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month'); // YYYY-MM format

    if (!month) {
      return NextResponse.json(
        { error: 'Se requiere el parámetro month' },
        { status: 400 }
      );
    }

    // Parse month
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0);

    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    console.log('[API Reports] Rango de fechas:', { startDateStr, endDateStr });

    // Get expenses for the month
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDateStr)
      .lte('date', endDateStr)
      .order('date', { ascending: true });

    if (expensesError) {
      console.error('[API Reports] Error obteniendo gastos:', expensesError);
      throw expensesError;
    }

    // Get budgets for the month
    const { data: budgets, error: budgetsError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', user.id)
      .eq('start_date', startDateStr);

    if (budgetsError) {
      console.error('[API Reports] Error obteniendo presupuestos:', budgetsError);
      throw budgetsError;
    }

    // Get budget logs for the month
    const startOfMonthTimestamp = new Date(year, monthNum - 1, 1).toISOString();
    const endOfMonthTimestamp = new Date(year, monthNum, 0, 23, 59, 59).toISOString();

    const { data: budgetLogs, error: logsError } = await supabase
      .from('budget_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('created_at', startOfMonthTimestamp)
      .lte('created_at', endOfMonthTimestamp)
      .order('created_at', { ascending: true });

    if (logsError) {
      console.error('[API Reports] Error obteniendo logs:', logsError);
      throw logsError;
    }

    console.log('[API Reports] Datos obtenidos:', {
      expenses: expenses?.length || 0,
      budgets: budgets?.length || 0,
      budgetLogs: budgetLogs?.length || 0,
    });

    return NextResponse.json({
      success: true,
      data: {
        month,
        expenses: expenses || [],
        budgets: budgets || [],
        budgetLogs: budgetLogs || [],
      },
    });
  } catch (error) {
    console.error('[API Reports] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener datos del reporte' },
      { status: 500 }
    );
  }
}
