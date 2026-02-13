import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    console.log('[API Savings Goal] Calculando progreso de meta...');

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const goalTarget = Number(searchParams.get('target'));
    const goalDeadline = searchParams.get('deadline'); // YYYY-MM
    const initialSavings = Number(searchParams.get('initialSavings') || '0');

    if (!goalTarget || !goalDeadline) {
      return NextResponse.json(
        { error: 'Se requieren target y deadline' },
        { status: 400 }
      );
    }

    // Calculate savings since current month
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const [deadlineYear, deadlineMonth] = goalDeadline.split('-').map(Number);

    // Get all budgets and expenses from current month to deadline
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(deadlineYear, deadlineMonth - 1, 1);

    // Get all budgets
    const { data: budgets } = await supabase
      .from('budgets')
      .select('amount, start_date')
      .eq('user_id', user.id)
      .eq('period', 'monthly')
      .eq('is_active', true)
      .gte('start_date', startDate.toISOString().split('T')[0])
      .lte('start_date', endDate.toISOString().split('T')[0]);

    // Get all expenses
    const { data: expenses } = await supabase
      .from('expenses')
      .select('amount, date')
      .eq('user_id', user.id)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0]);

    // Calculate total budgets and expenses
    const totalBudgeted = budgets?.reduce((sum, b) => sum + Number(b.amount), 0) || 0;
    const totalSpent = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

    // Calculate savings: Budget - Spent + Initial Savings
    const totalSaved = totalBudgeted - totalSpent + initialSavings;

    // Calculate months remaining
    const monthsRemaining =
      (deadlineYear - now.getFullYear()) * 12 + (deadlineMonth - (now.getMonth() + 1));

    // Calculate progress
    const progress = Math.max(0, Math.min(100, (totalSaved / goalTarget) * 100));

    // Calculate monthly savings needed
    const remaining = goalTarget - totalSaved;
    const monthlySavingsNeeded = monthsRemaining > 0 ? remaining / monthsRemaining : 0;

    // Get current month budget and expenses for current pace
    const currentMonthStart = startDate.toISOString().split('T')[0];
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];

    const { data: currentBudgets } = await supabase
      .from('budgets')
      .select('amount')
      .eq('user_id', user.id)
      .eq('start_date', currentMonthStart);

    const { data: currentExpenses } = await supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', user.id)
      .gte('date', currentMonthStart)
      .lte('date', currentMonthEnd);

    const currentMonthBudget =
      currentBudgets?.reduce((sum, b) => sum + Number(b.amount), 0) || 0;
    const currentMonthSpent =
      currentExpenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
    const currentMonthSavings = currentMonthBudget - currentMonthSpent;

    // Determine if on track
    const onTrack = totalSaved >= (goalTarget / (monthsRemaining + 1)) * 1 || progress >= 100;

    console.log('[API Savings Goal] Calculado:', {
      totalSaved,
      progress,
      monthsRemaining,
      onTrack,
    });

    return NextResponse.json({
      success: true,
      data: {
        totalSaved,
        totalBudgeted,
        totalSpent,
        progress,
        monthsRemaining: Math.max(0, monthsRemaining),
        remaining: Math.max(0, remaining),
        monthlySavingsNeeded: Math.max(0, monthlySavingsNeeded),
        onTrack,
        currentMonthSavings,
        currentMonthBudget,
        currentMonthSpent,
      },
    });
  } catch (error) {
    console.error('[API Savings Goal] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Error al calcular meta de ahorro' },
      { status: 500 }
    );
  }
}
