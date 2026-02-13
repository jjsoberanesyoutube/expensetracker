import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatCard } from '@/components/dashboard/StatCard';
import { AlertBanner } from '@/components/dashboard/AlertBanner';
import { QuickAction } from '@/components/dashboard/QuickAction';
import { BudgetProgress } from '@/components/dashboard/BudgetProgress';
import { RecentExpenseItem } from '@/components/dashboard/RecentExpenseItem';
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch recent expenses
  const { data: expenses } = await supabase
    .from('expenses')
    .select('*')
    .eq('user_id', user?.id)
    .order('date', { ascending: false })
    .limit(5);

  // Calculate stats
  const today = new Date().toISOString().split('T')[0];
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const weekStart = startOfWeek.toISOString().split('T')[0];
  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  ).toISOString().split('T')[0];

  const { data: todayExpenses } = await supabase
    .from('expenses')
    .select('amount')
    .eq('user_id', user?.id)
    .eq('date', today);

  const { data: weekExpenses } = await supabase
    .from('expenses')
    .select('amount')
    .eq('user_id', user?.id)
    .gte('date', weekStart);

  const { data: monthExpenses } = await supabase
    .from('expenses')
    .select('amount')
    .eq('user_id', user?.id)
    .gte('date', monthStart);

  const todayTotal = todayExpenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  const weekTotal = weekExpenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  const monthTotal = monthExpenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

  // Fetch real budget data for current month
  const { data: currentBudget } = await supabase
    .from('budgets')
    .select('amount')
    .eq('user_id', user?.id)
    .eq('period', 'monthly')
    .eq('start_date', monthStart)
    .eq('is_active', true)
    .single();

  const monthlyBudget = currentBudget ? Number(currentBudget.amount) : 0;
  const remainingBudget = monthlyBudget - monthTotal;

  // Fetch budgets by category for current month
  const { data: categoryBudgets } = await supabase
    .from('budgets')
    .select('category, amount')
    .eq('user_id', user?.id)
    .eq('period', 'monthly')
    .eq('start_date', monthStart)
    .eq('is_active', true)
    .not('category', 'is', null);

  // Create a map of category budgets
  const categoryBudgetMap = new Map<string, number>();
  categoryBudgets?.forEach((budget) => {
    if (budget.category) {
      categoryBudgetMap.set(budget.category, Number(budget.amount));
    }
  });

  // Fetch real category data from expenses
  const { data: categoryExpenses } = await supabase
    .from('expenses')
    .select('category, amount')
    .eq('user_id', user?.id)
    .gte('date', monthStart);

  // Group expenses by category and calculate totals
  const categoryMap = new Map<string, number>();
  categoryExpenses?.forEach((expense) => {
    const current = categoryMap.get(expense.category) || 0;
    categoryMap.set(expense.category, current + Number(expense.amount));
  });

  // Category icons and colors mapping
  const categoryIcons: Record<string, { icon: string; color: string }> = {
    'Alimentos': { icon: '🍔', color: 'bg-orange-500' },
    'Transporte': { icon: '🚗', color: 'bg-blue-500' },
    'Compras': { icon: '🛒', color: 'bg-green-500' },
    'Entretenimiento': { icon: '🎬', color: 'bg-purple-500' },
    'Salud': { icon: '⚕️', color: 'bg-red-500' },
    'Educación': { icon: '📚', color: 'bg-cyan-500' },
    'Servicios': { icon: '🔧', color: 'bg-indigo-500' },
    'Hogar': { icon: '🏠', color: 'bg-pink-500' },
    'Ropa': { icon: '👕', color: 'bg-amber-500' },
    'Otros': { icon: '📦', color: 'bg-gray-500' },
  };

  // Convert to array and sort by amount
  const categoryData = Array.from(categoryMap.entries())
    .map(([name, amount]) => ({
      name,
      amount,
      color: categoryIcons[name]?.color || 'bg-gray-500',
      icon: categoryIcons[name]?.icon || '📦',
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5); // Show top 5 categories

  // Check if need budget for next month (less than 5 days to end of month)
  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const daysUntilEndOfMonth = Math.ceil(
    (endOfMonth.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  let showBudgetAlert = false;
  if (daysUntilEndOfMonth < 5) {
    // Check if budget exists for next month
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const nextMonthStart = nextMonth.toISOString().split('T')[0];

    const { data: nextMonthBudget } = await supabase
      .from('budgets')
      .select('id')
      .eq('user_id', user?.id)
      .eq('period', 'monthly')
      .eq('start_date', nextMonthStart)
      .eq('is_active', true)
      .single();

    showBudgetAlert = !nextMonthBudget;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          ¡Hola, {user?.email?.split('@')[0]}! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Aquí está el resumen de tus gastos de hoy
        </p>
      </div>

      {/* Alerts */}
      {showBudgetAlert && (
        <AlertBanner
          title="⏰ Registra tu presupuesto del próximo mes"
          message={`Faltan ${daysUntilEndOfMonth} días para que termine el mes. No olvides registrar tu presupuesto para el mes siguiente.`}
          variant="info"
          action={{ text: 'Ir a Presupuestos', href: '/budgets' }}
        />
      )}

      {monthlyBudget > 0 && monthTotal > monthlyBudget * 0.8 && (
        <AlertBanner
          title="⚠️ Alerta de Presupuesto"
          message={`Has gastado el ${Math.round((monthTotal / monthlyBudget) * 100)}% de tu presupuesto mensual.`}
          variant={monthTotal > monthlyBudget ? 'danger' : 'warning'}
        />
      )}

      {monthlyBudget === 0 && monthTotal > 0 && (
        <AlertBanner
          title="📊 Establece tu presupuesto mensual"
          message="Aún no has registrado un presupuesto para este mes. Te ayudará a controlar mejor tus gastos."
          variant="info"
          action={{ text: 'Crear Presupuesto', href: '/budgets' }}
        />
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Gasto Hoy"
          value={`$${todayTotal.toFixed(2)}`}
          icon="💵"
          iconBgColor="text-green-500"
        />
        <StatCard
          title="Gasto Semanal"
          value={`$${weekTotal.toFixed(2)}`}
          icon="📅"
          iconBgColor="text-blue-500"
        />
        <StatCard
          title="Gasto Mensual"
          value={`$${monthTotal.toFixed(2)}`}
          icon="📊"
          iconBgColor="text-indigo-500"
        />
        <StatCard
          title="Presupuesto Restante"
          value={monthlyBudget > 0 ? `$${remainingBudget.toFixed(2)}` : 'Sin presupuesto'}
          icon="💰"
          iconBgColor="text-purple-500"
          trend={
            monthlyBudget > 0
              ? {
                  value: `${Math.round((remainingBudget / monthlyBudget) * 100)}%`,
                  isPositive: remainingBudget > 0,
                }
              : undefined
          }
        />
      </div>

      {/* Quick Action */}
      <QuickAction
        title="¿Acabas de hacer un gasto?"
        description="Registra tus gastos rápidamente usando lenguaje natural"
        buttonText="Registrar Gasto"
        href="/expenses/new"
      />

      {/* Budget Progress */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Presupuestos del Mes
          </h2>
          <Link
            href="/budgets"
            className="text-sm text-indigo-600 hover:underline"
          >
            Gestionar
          </Link>
        </div>
        <div className="space-y-4">
          {monthlyBudget > 0 ? (
            <>
              <BudgetProgress
                name="Presupuesto General"
                spent={monthTotal}
                total={monthlyBudget}
              />
              {/* Show category budgets if they exist */}
              {categoryBudgets && categoryBudgets.length > 0 ? (
                categoryBudgets.map((budget) => {
                  const categorySpent = categoryMap.get(budget.category!) || 0;
                  return (
                    <BudgetProgress
                      key={budget.category}
                      name={budget.category!}
                      spent={categorySpent}
                      total={Number(budget.amount)}
                    />
                  );
                })
              ) : null}
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">
                No has establecido un presupuesto para este mes
              </p>
              <Link
                href="/budgets"
                className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Crear Presupuesto
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Expenses */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Gastos Recientes
            </h2>
            <Link
              href="/expenses/new"
              className="text-sm text-indigo-600 hover:underline"
            >
              Ver todos
            </Link>
          </div>
          <div className="space-y-3">
            {expenses && expenses.length > 0 ? (
              expenses.map((expense) => (
                <RecentExpenseItem
                  key={expense.id}
                  description={expense.description}
                  category={expense.category}
                  amount={Number(expense.amount)}
                  date={expense.date}
                />
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">
                No hay gastos registrados aún
              </p>
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Gastos por Categoría
          </h2>
          <div className="space-y-3">
            {monthTotal > 0 ? (
              categoryData
                .filter((cat) => cat.amount > 0)
                .map((category) => (
                  <CategoryBreakdown
                    key={category.name}
                    name={category.name}
                    icon={category.icon}
                    amount={category.amount}
                    total={monthTotal}
                    color={category.color}
                  />
                ))
            ) : (
              <p className="text-gray-500 text-center py-8">
                No hay datos de categorías aún
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
