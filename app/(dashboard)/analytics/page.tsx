'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

interface DailyData {
  date: string;
  day: number;
  amount: number;
  cumulative: number;
}

interface CategoryData {
  name: string;
  value: number;
  percentage: string;
}

interface Insight {
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
}

interface Summary {
  total: number;
  averagePerDay: number;
  daysInMonth: number;
  expenseCount: number;
  prevMonthTotal: number;
  maxDay: string;
  maxAmount: number;
  topCategory: string;
  topCategoryAmount: number;
}

interface MonthComparison {
  month: string;
  monthKey: string;
  total: number;
}

interface Prediction {
  nextMonth: number;
  trend: 'up' | 'down' | 'stable';
  last6MonthsAvg: number;
}

interface UnusualExpense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

interface AnalyticsData {
  month: string;
  summary: Summary;
  dailyData: DailyData[];
  categoryData: CategoryData[];
  insights: Insight[];
  monthsComparison: MonthComparison[];
  prediction: Prediction;
  unusualExpenses: UnusualExpense[];
}

interface SavingsGoal {
  target: number;
  deadline: string;
  initialSavings: number;
}

interface SavingsProgress {
  totalSaved: number;
  totalBudgeted: number;
  totalSpent: number;
  progress: number;
  monthsRemaining: number;
  remaining: number;
  monthlySavingsNeeded: number;
  onTrack: boolean;
  currentMonthSavings: number;
  currentMonthBudget: number;
  currentMonthSpent: number;
}

const COLORS = [
  '#6366f1',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
  '#f97316',
  '#6b7280',
  '#14b8a6',
];

export default function AnalyticsPage() {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingsGoal, setSavingsGoal] = useState<SavingsGoal | null>(null);
  const [savingsProgress, setSavingsProgress] = useState<SavingsProgress | null>(null);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalAmount, setGoalAmount] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [initialSavings, setInitialSavings] = useState('');
  const { showToast } = useToast();

  // Load savings goal from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('savingsGoal');
    if (stored) {
      setSavingsGoal(JSON.parse(stored));
    }
  }, []);

  // Initialize with current month
  useEffect(() => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(currentMonth);
    loadAnalytics(currentMonth);
  }, []);

  const generateMonthOptions = () => {
    const options = [];
    const now = new Date();

    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('es-MX', { year: 'numeric', month: 'long' });
      options.push({ value, label });
    }

    return options;
  };

  const monthOptions = generateMonthOptions();

  const loadAnalytics = async (month: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/analytics?month=${month}`);
      const data = await response.json();

      if (data.success) {
        setAnalyticsData(data.data);
      } else {
        showToast(data.error || 'Error al cargar análisis', 'error');
      }
    } catch (error) {
      console.error('Error cargando análisis:', error);
      showToast('Error al cargar análisis', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month);
    loadAnalytics(month);
  };

  const handleSaveGoal = async () => {
    if (!goalAmount || !goalDeadline) {
      showToast('Por favor completa todos los campos', 'warning');
      return;
    }

    const goal: SavingsGoal = {
      target: Number(goalAmount),
      deadline: goalDeadline,
      initialSavings: Number(initialSavings) || 0,
    };

    localStorage.setItem('savingsGoal', JSON.stringify(goal));
    setSavingsGoal(goal);
    setShowGoalForm(false);
    setGoalAmount('');
    setGoalDeadline('');
    setInitialSavings('');
    await loadSavingsProgress(goal);
    showToast('Meta de ahorro guardada', 'success');
  };

  const loadSavingsProgress = async (goal: SavingsGoal) => {
    try {
      const response = await fetch(
        `/api/savings-goal?target=${goal.target}&deadline=${goal.deadline}&initialSavings=${goal.initialSavings || 0}`
      );
      const data = await response.json();

      if (data.success) {
        setSavingsProgress(data.data);
      }
    } catch (error) {
      console.error('Error cargando progreso de meta:', error);
    }
  };

  // Load savings progress when goal changes
  useEffect(() => {
    if (savingsGoal) {
      loadSavingsProgress(savingsGoal);
    }
  }, [savingsGoal]);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'info':
        return '💡';
      default:
        return 'ℹ️';
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      default:
        return '➡️';
    }
  };

  if (loading && !analyticsData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando análisis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Análisis Financiero Avanzado</h1>
          <p className="text-gray-600 mt-2">
            Insights inteligentes para mejorar tus finanzas
          </p>
        </div>
        <div className="w-64">
          <select
            value={selectedMonth}
            onChange={(e) => handleMonthChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {monthOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {analyticsData && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Total Gastado</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-2">
                    ${analyticsData.summary.total.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {analyticsData.summary.expenseCount} transacciones
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Promedio Diario</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    ${analyticsData.summary.averagePerDay.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">por día del mes</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Predicción Próximo Mes</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">
                    ${analyticsData.prediction.nextMonth.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {getTrendIcon(analyticsData.prediction.trend)} Tendencia{' '}
                    {analyticsData.prediction.trend === 'up'
                      ? 'al alza'
                      : analyticsData.prediction.trend === 'down'
                      ? 'a la baja'
                      : 'estable'}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">vs Mes Anterior</p>
                  {analyticsData.summary.prevMonthTotal > 0 ? (
                    <>
                      <p
                        className={`text-3xl font-bold mt-2 ${
                          analyticsData.summary.total <= analyticsData.summary.prevMonthTotal
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {analyticsData.summary.total <= analyticsData.summary.prevMonthTotal
                          ? '↓'
                          : '↑'}{' '}
                        {(
                          ((analyticsData.summary.total - analyticsData.summary.prevMonthTotal) /
                            analyticsData.summary.prevMonthTotal) *
                          100
                        ).toFixed(1)}
                        %
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        ${analyticsData.summary.prevMonthTotal.toFixed(2)} anterior
                      </p>
                    </>
                  ) : (
                    <p className="text-2xl text-gray-400 mt-2">Sin datos</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Savings Goal Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>🎯 Meta de Ahorro</CardTitle>
                {!showGoalForm && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowGoalForm(!showGoalForm)}
                  >
                    {savingsGoal ? 'Editar Meta' : 'Establecer Meta'}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {showGoalForm ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <Input
                      label="Monto objetivo ($)"
                      type="number"
                      value={goalAmount}
                      onChange={(e) => setGoalAmount(e.target.value)}
                      placeholder="10000"
                    />
                    <Input
                      label="Fecha límite"
                      type="month"
                      value={goalDeadline}
                      onChange={(e) => setGoalDeadline(e.target.value)}
                    />
                    <Input
                      label="Ahorro inicial ($)"
                      type="number"
                      value={initialSavings}
                      onChange={(e) => setInitialSavings(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <p className="text-sm text-gray-600">
                    <strong>¿Cómo funciona?</strong> Tu ahorro se calcula automáticamente como:{' '}
                    <span className="font-semibold text-indigo-600">
                      Presupuesto - Gastos
                    </span>
                    . Si ya tienes dinero ahorrado, agrégalo en &quot;Ahorro inicial&quot;.
                  </p>
                  <div className="flex gap-2">
                    <Button onClick={handleSaveGoal}>Guardar Meta</Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setShowGoalForm(false);
                        setGoalAmount('');
                        setGoalDeadline('');
                        setInitialSavings('');
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : savingsGoal && savingsProgress ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-indigo-50 rounded-lg">
                      <p className="text-sm text-gray-600">Meta</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        ${savingsGoal.target.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        hasta{' '}
                        {new Date(savingsGoal.deadline + '-01').toLocaleDateString('es-MX', {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-600">Total Ahorrado</p>
                      <p className="text-2xl font-bold text-green-600">
                        ${savingsProgress.totalSaved.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {savingsProgress.progress.toFixed(1)}% de tu meta
                      </p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <p className="text-sm text-gray-600">Falta Ahorrar</p>
                      <p className="text-2xl font-bold text-orange-600">
                        ${savingsProgress.remaining.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        ${savingsProgress.monthlySavingsNeeded.toFixed(2)}/mes
                      </p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-gray-600">Tiempo Restante</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {(() => {
                          const now = new Date();
                          const [year, month] = savingsGoal.deadline.split('-').map(Number);
                          const deadlineDate = new Date(year, month, 0); // Último día del mes límite
                          const daysRemaining = Math.ceil(
                            (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                          );
                          return Math.max(0, daysRemaining);
                        })()}
                      </p>
                      <p className="text-xs text-gray-500">días hasta tu meta</p>
                    </div>
                  </div>

                  {/* Desglose de ahorro */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">💰 Total Presupuestado</p>
                      <p className="text-lg font-bold text-gray-800">
                        ${savingsProgress.totalBudgeted.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">💸 Total Gastado</p>
                      <p className="text-lg font-bold text-gray-800">
                        ${savingsProgress.totalSpent.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-600">✅ Este Mes</p>
                      <p className="text-lg font-bold text-green-600">
                        ${savingsProgress.currentMonthSavings.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Presupuesto: ${savingsProgress.currentMonthBudget.toFixed(2)} | Gastado: $
                        {savingsProgress.currentMonthSpent.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Barra de progreso */}
                  <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all flex items-center justify-center text-white text-sm font-semibold ${
                        savingsProgress.onTrack ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(savingsProgress.progress, 100)}%` }}
                    >
                      {savingsProgress.progress >= 10 &&
                        `${savingsProgress.progress.toFixed(1)}%`}
                    </div>
                  </div>

                  {/* Mensaje de estado */}
                  <div
                    className={`p-4 rounded-lg border ${
                      savingsProgress.onTrack
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    {savingsProgress.onTrack ? (
                      <div className="text-center">
                        <p className="text-green-700 font-semibold">
                          ✓ ¡Excelente! Vas en buen camino para alcanzar tu meta
                        </p>
                        <p className="text-sm text-green-600 mt-1">
                          Continúa manteniendo tus gastos bajo control
                        </p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className="text-red-700 font-semibold">
                          ⚠️ Necesitas ahorrar más para alcanzar tu meta
                        </p>
                        <p className="text-sm text-red-600 mt-1">
                          Debes ahorrar ${savingsProgress.monthlySavingsNeeded.toFixed(2)} por mes
                          de aquí en adelante
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No has establecido una meta de ahorro</p>
                  <p className="text-sm mt-2">
                    Establece una meta para hacer seguimiento a tu progreso
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Multi-Month Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>📊 Comparación Últimos 6 Meses</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analyticsData.monthsComparison}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => `$${value.toFixed(2)}`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                    name="Total Gastado"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Unusual Expenses Alert */}
          {analyticsData.unusualExpenses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>⚠️ Gastos Inusuales Detectados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analyticsData.unusualExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{expense.description}</p>
                        <p className="text-sm text-gray-600">
                          {expense.category} •{' '}
                          {new Date(expense.date).toLocaleDateString('es-MX')}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-yellow-700">
                        ${expense.amount.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Insights */}
          {analyticsData.insights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>💡 Insights Financieros</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analyticsData.insights.map((insight, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{getInsightIcon(insight.type)}</span>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                          <p className="text-sm opacity-90">{insight.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Daily Expenses Chart */}
          <Card>
            <CardHeader>
              <CardTitle>📈 Gastos Diarios y Tendencia Acumulada</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={analyticsData.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Día del Mes', position: 'insideBottom', offset: -5 }}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Gasto ($)', angle: -90, position: 'insideLeft' }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Acumulado ($)', angle: 90, position: 'insideRight' }}
                  />
                  <Tooltip
                    formatter={(value: number) => `$${value.toFixed(2)}`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="amount"
                    fill="#6366f1"
                    name="Gasto Diario"
                    radius={[8, 8, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="cumulative"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Acumulado"
                    dot={{ fill: '#f59e0b', r: 3 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          {analyticsData.categoryData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🎯 Distribución por Categoría</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie
                        data={analyticsData.categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ percentage }: any) => `${percentage}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {analyticsData.categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => `$${value.toFixed(2)}`}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📋 Desglose por Categoría</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analyticsData.categoryData
                      .sort((a, b) => b.value - a.value)
                      .map((category, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            ></div>
                            <span className="font-medium text-gray-700">{category.name}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-800">
                              ${category.value.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500">{category.percentage}%</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}

      {!analyticsData && !loading && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-gray-500">
              <p className="text-lg">No hay datos disponibles para este mes</p>
              <p className="text-sm mt-2">Intenta seleccionar otro mes</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
