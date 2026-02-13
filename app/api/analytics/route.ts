import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    console.log('[API Analytics] Obteniendo datos de análisis...');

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

    console.log('[API Analytics] Rango de fechas:', { startDateStr, endDateStr });

    // Get expenses for the month
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDateStr)
      .lte('date', endDateStr)
      .order('date', { ascending: true });

    if (expensesError) {
      console.error('[API Analytics] Error obteniendo gastos:', expensesError);
      throw expensesError;
    }

    // Get last 6 months for comparison
    const monthsData = [];
    for (let i = 0; i < 6; i++) {
      const mStart = new Date(year, monthNum - 1 - i, 1);
      const mEnd = new Date(year, monthNum - i, 0);
      const mStartStr = mStart.toISOString().split('T')[0];
      const mEndStr = mEnd.toISOString().split('T')[0];

      const { data: monthExpenses } = await supabase
        .from('expenses')
        .select('amount')
        .eq('user_id', user.id)
        .gte('date', mStartStr)
        .lte('date', mEndStr);

      const total = monthExpenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      monthsData.push({
        month: mStart.toLocaleDateString('es-MX', { month: 'short', year: 'numeric' }),
        monthKey: `${mStart.getFullYear()}-${String(mStart.getMonth() + 1).padStart(2, '0')}`,
        total,
      });
    }

    // Previous month data
    const prevMonthStart = new Date(year, monthNum - 2, 1);
    const prevMonthEnd = new Date(year, monthNum - 1, 0);
    const prevMonthStartStr = prevMonthStart.toISOString().split('T')[0];
    const prevMonthEndStr = prevMonthEnd.toISOString().split('T')[0];

    const { data: prevMonthExpenses } = await supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', user.id)
      .gte('date', prevMonthStartStr)
      .lte('date', prevMonthEndStr);

    // Calculate statistics
    const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
    const prevMonthTotal = prevMonthExpenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

    const daysInMonth = endDate.getDate();
    const averagePerDay = totalExpenses / daysInMonth;

    // Group by day
    const byDay: { [key: string]: number } = {};
    expenses?.forEach((expense) => {
      const day = expense.date;
      byDay[day] = (byDay[day] || 0) + Number(expense.amount);
    });

    // Group by category
    const byCategory: { [key: string]: number } = {};
    expenses?.forEach((expense) => {
      const category = expense.category || 'Sin categoría';
      byCategory[category] = (byCategory[category] || 0) + Number(expense.amount);
    });

    // Find max day
    let maxDay = '';
    let maxAmount = 0;
    Object.entries(byDay).forEach(([day, amount]) => {
      if (amount > maxAmount) {
        maxAmount = amount;
        maxDay = day;
      }
    });

    // Find top category
    let topCategory = '';
    let topCategoryAmount = 0;
    Object.entries(byCategory).forEach(([category, amount]) => {
      if (amount > topCategoryAmount) {
        topCategoryAmount = amount;
        topCategory = category;
      }
    });

    // Calculate daily data for chart (fill missing days with 0)
    const dailyData = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, monthNum - 1, day);
      const dateStr = date.toISOString().split('T')[0];
      dailyData.push({
        date: dateStr,
        day: day,
        amount: byDay[dateStr] || 0,
      });
    }

    // Calculate cumulative data
    let cumulative = 0;
    const cumulativeData = dailyData.map((item) => {
      cumulative += item.amount;
      return {
        ...item,
        cumulative,
      };
    });

    // Category data for pie chart
    const categoryData = Object.entries(byCategory).map(([category, amount]) => ({
      name: category,
      value: amount,
      percentage: ((amount / totalExpenses) * 100).toFixed(1),
    }));

    // Generate insights
    const insights = [];

    // Comparison with previous month
    if (prevMonthTotal > 0) {
      const difference = totalExpenses - prevMonthTotal;
      const percentChange = ((difference / prevMonthTotal) * 100).toFixed(1);
      if (difference > 0) {
        insights.push({
          type: 'warning',
          title: 'Aumento en gastos',
          message: `Gastaste $${difference.toFixed(2)} más que el mes anterior (${percentChange}% más)`,
        });
      } else if (difference < 0) {
        insights.push({
          type: 'success',
          title: 'Reducción en gastos',
          message: `Ahorraste $${Math.abs(difference).toFixed(2)} comparado con el mes anterior (${Math.abs(Number(percentChange))}% menos)`,
        });
      }
    }

    // Top category insight
    if (topCategory && topCategoryAmount > 0) {
      const percentage = ((topCategoryAmount / totalExpenses) * 100).toFixed(1);
      insights.push({
        type: 'info',
        title: 'Categoría principal',
        message: `${topCategory} representa el ${percentage}% de tus gastos ($${topCategoryAmount.toFixed(2)})`,
      });
    }

    // High expense day
    if (maxDay && maxAmount > averagePerDay * 2) {
      const dayName = new Date(maxDay).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' });
      insights.push({
        type: 'info',
        title: 'Día de mayor gasto',
        message: `El ${dayName} gastaste $${maxAmount.toFixed(2)}, ${((maxAmount / averagePerDay) - 1).toFixed(0)}x más que el promedio diario`,
      });
    }

    // Daily average recommendation
    const remainingDays = daysInMonth - new Date().getDate();
    if (remainingDays > 0 && month === new Date().toISOString().substring(0, 7)) {
      insights.push({
        type: 'info',
        title: 'Proyección',
        message: `Al ritmo actual, terminarás el mes con aproximadamente $${(totalExpenses + (averagePerDay * remainingDays)).toFixed(2)}`,
      });
    }

    // Detect unusual expenses (> 2x average)
    const averageExpenseAmount = totalExpenses / (expenses?.length || 1);
    const unusualExpenses = expenses?.filter((e) => Number(e.amount) > averageExpenseAmount * 2) || [];

    if (unusualExpenses.length > 0) {
      const totalUnusual = unusualExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
      insights.push({
        type: 'warning',
        title: 'Gastos inusuales detectados',
        message: `${unusualExpenses.length} gasto(s) por $${totalUnusual.toFixed(2)} son significativamente más altos que tu promedio`,
      });
    }

    // Calculate average of last 6 months for prediction
    const last6MonthsAvg = monthsData.reduce((sum, m) => sum + m.total, 0) / monthsData.length;
    const nextMonthPrediction = last6MonthsAvg;

    // Trend analysis
    const recentMonths = monthsData.slice(0, 3).reverse();
    const olderMonths = monthsData.slice(3, 6).reverse();
    const recentAvg = recentMonths.reduce((sum, m) => sum + m.total, 0) / recentMonths.length;
    const olderAvg = olderMonths.reduce((sum, m) => sum + m.total, 0) / olderMonths.length;
    const trend = recentAvg > olderAvg ? 'up' : recentAvg < olderAvg ? 'down' : 'stable';

    console.log('[API Analytics] Estadísticas calculadas:', {
      total: totalExpenses,
      categories: Object.keys(byCategory).length,
      days: Object.keys(byDay).length,
      unusualExpenses: unusualExpenses.length,
      trend,
    });

    return NextResponse.json({
      success: true,
      data: {
        month,
        summary: {
          total: totalExpenses,
          averagePerDay,
          daysInMonth,
          expenseCount: expenses?.length || 0,
          prevMonthTotal,
          maxDay,
          maxAmount,
          topCategory,
          topCategoryAmount,
        },
        dailyData: cumulativeData,
        categoryData,
        insights,
        monthsComparison: monthsData.reverse(), // Oldest to newest
        prediction: {
          nextMonth: nextMonthPrediction,
          trend,
          last6MonthsAvg,
        },
        unusualExpenses: unusualExpenses.map((e) => ({
          id: e.id,
          description: e.description,
          amount: Number(e.amount),
          category: e.category,
          date: e.date,
        })),
      },
    });
  } catch (error) {
    console.error('[API Analytics] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Error al obtener análisis' },
      { status: 500 }
    );
  }
}
