'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

interface Budget {
  id: string;
  name: string;
  amount: number;
  start_date: string;
}

interface BudgetLog {
  id: string;
  action: string;
  month: string;
  old_amount: number | null;
  new_amount: number | null;
  created_at: string;
}

interface ReportData {
  expenses: Expense[];
  budgets: Budget[];
  budgetLogs: BudgetLog[];
}

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  // Initialize with current month
  useEffect(() => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setSelectedMonth(currentMonth);
  }, []);

  // Generate month options (last 12 months + next 12 months)
  const generateMonthOptions = () => {
    const options = [];
    const now = new Date();

    for (let i = -12; i <= 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('es-MX', { year: 'numeric', month: 'long' });
      options.push({ value, label });
    }

    return options;
  };

  const monthOptions = generateMonthOptions();

  const handleLoadReport = async () => {
    if (!selectedMonth) {
      showToast('Por favor selecciona un mes', 'warning');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/reports?month=${selectedMonth}`);
      const data = await response.json();

      if (data.success) {
        setReportData(data.data);
        showToast('Reporte cargado exitosamente', 'success');
      } else {
        showToast(data.error || 'Error al cargar el reporte', 'error');
      }
    } catch (error) {
      console.error('Error cargando reporte:', error);
      showToast('Error al cargar el reporte', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    if (!reportData) {
      showToast('Primero carga el reporte', 'warning');
      return;
    }

    // Generate CSV content
    let csvContent = '';

    // Header
    csvContent += 'REPORTE MENSUAL DE GASTOS Y PRESUPUESTOS\n';
    csvContent += `Mes: ${selectedMonth}\n`;
    csvContent += `Generado: ${new Date().toLocaleString('es-MX')}\n`;
    csvContent += '\n';

    // Expenses section
    csvContent += '=== GASTOS ===\n';
    csvContent += 'Fecha,Descripción,Monto,Categoría\n';
    reportData.expenses.forEach((expense) => {
      csvContent += `${expense.date},"${expense.description}",${expense.amount},${expense.category}\n`;
    });
    const totalExpenses = reportData.expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    csvContent += `,,TOTAL,${totalExpenses.toFixed(2)}\n`;
    csvContent += '\n';

    // Budgets section
    csvContent += '=== PRESUPUESTOS ===\n';
    csvContent += 'Nombre,Monto,Fecha\n';
    reportData.budgets.forEach((budget) => {
      csvContent += `"${budget.name}",${budget.amount},${budget.start_date}\n`;
    });
    const totalBudgets = reportData.budgets.reduce((sum, b) => sum + Number(b.amount), 0);
    csvContent += `,TOTAL,${totalBudgets.toFixed(2)}\n`;
    csvContent += '\n';

    // Budget logs section
    csvContent += '=== ACTUALIZACIONES DE PRESUPUESTO ===\n';
    csvContent += 'Fecha,Acción,Mes,Monto Anterior,Monto Nuevo\n';
    reportData.budgetLogs.forEach((log) => {
      const date = new Date(log.created_at).toLocaleString('es-MX');
      csvContent += `${date},${log.action},${log.month},${log.old_amount || 'N/A'},${log.new_amount || 'N/A'}\n`;
    });
    csvContent += '\n';

    // Summary
    csvContent += '=== RESUMEN ===\n';
    csvContent += `Total Gastos:,${totalExpenses.toFixed(2)}\n`;
    csvContent += `Total Presupuestos:,${totalBudgets.toFixed(2)}\n`;
    csvContent += `Diferencia:,${(totalBudgets - totalExpenses).toFixed(2)}\n`;

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `reporte-${selectedMonth}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Reporte descargado exitosamente', 'success');
  };

  const formatActionText = (action: string, oldAmount: number | null, newAmount: number | null) => {
    if (action === 'created') {
      return `Creado - Monto inicial: $${newAmount?.toFixed(2)}`;
    } else if (action === 'updated') {
      return `Actualizado - De $${oldAmount?.toFixed(2)} a $${newAmount?.toFixed(2)}`;
    } else if (action === 'deleted') {
      return `Eliminado - Monto: $${oldAmount?.toFixed(2)}`;
    }
    return action;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Reportes</h1>
        <p className="text-gray-600 mt-2">
          Visualiza y descarga reportes mensuales de tus gastos y presupuestos
        </p>
      </div>

      {/* Month Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Seleccionar Mes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mes a reportar
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {monthOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <Button onClick={handleLoadReport} loading={loading}>
              Cargar Reporte
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Data Preview */}
      {reportData && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Total Gastos</p>
                  <p className="text-3xl font-bold text-red-600">
                    ${reportData.expenses.reduce((sum, e) => sum + Number(e.amount), 0).toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {reportData.expenses.length} registro(s)
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Total Presupuestos</p>
                  <p className="text-3xl font-bold text-indigo-600">
                    ${reportData.budgets.reduce((sum, b) => sum + Number(b.amount), 0).toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {reportData.budgets.length} presupuesto(s)
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Actualizaciones</p>
                  <p className="text-3xl font-bold text-gray-700">
                    {reportData.budgetLogs.length}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    modificaciones
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Expenses Table */}
          <Card>
            <CardHeader>
              <CardTitle>Gastos ({reportData.expenses.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {reportData.expenses.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Descripción</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Categoría</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.expenses.map((expense) => (
                        <tr key={expense.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-600">
                            {new Date(expense.date).toLocaleDateString('es-MX')}
                          </td>
                          <td className="py-3 px-4 text-gray-800">{expense.description}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-sm">
                              {expense.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-gray-800">
                            ${Number(expense.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-bold">
                        <td colSpan={3} className="py-3 px-4 text-right">TOTAL:</td>
                        <td className="py-3 px-4 text-right text-indigo-600">
                          ${reportData.expenses.reduce((sum, e) => sum + Number(e.amount), 0).toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No hay gastos registrados en este mes</p>
              )}
            </CardContent>
          </Card>

          {/* Budgets Table */}
          <Card>
            <CardHeader>
              <CardTitle>Presupuestos ({reportData.budgets.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {reportData.budgets.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Nombre</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.budgets.map((budget) => (
                        <tr key={budget.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-800">{budget.name}</td>
                          <td className="py-3 px-4 text-gray-600">
                            {new Date(budget.start_date).toLocaleDateString('es-MX')}
                          </td>
                          <td className="py-3 px-4 text-right font-medium text-gray-800">
                            ${Number(budget.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-bold">
                        <td colSpan={2} className="py-3 px-4 text-right">TOTAL:</td>
                        <td className="py-3 px-4 text-right text-indigo-600">
                          ${reportData.budgets.reduce((sum, b) => sum + Number(b.amount), 0).toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No hay presupuestos registrados en este mes</p>
              )}
            </CardContent>
          </Card>

          {/* Budget Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Actualizaciones de Presupuesto ({reportData.budgetLogs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {reportData.budgetLogs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Mes</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.budgetLogs.map((log) => (
                        <tr key={log.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-600">
                            {new Date(log.created_at).toLocaleString('es-MX')}
                          </td>
                          <td className="py-3 px-4 text-gray-700">{log.month}</td>
                          <td className="py-3 px-4 text-gray-800">
                            {formatActionText(log.action, log.old_amount, log.new_amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No hay actualizaciones registradas en este mes</p>
              )}
            </CardContent>
          </Card>

          {/* Download Button */}
          <div className="flex justify-end">
            <Button onClick={handleDownloadCSV} variant="primary" size="lg">
              📥 Descargar Reporte CSV
            </Button>
          </div>
        </>
      )}

      {!reportData && !loading && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-gray-500">
              <p className="text-lg">Selecciona un mes y haz clic en &quot;Cargar Reporte&quot;</p>
              <p className="text-sm mt-2">para visualizar los datos</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
