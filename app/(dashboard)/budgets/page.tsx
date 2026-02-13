'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface Budget {
  id: string;
  amount: number;
  start_date: string;
  end_date: string;
  name: string;
}

interface BudgetLog {
  id: string;
  action: 'created' | 'updated' | 'deleted';
  month: string;
  old_amount: number | null;
  new_amount: number | null;
  created_at: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [logs, setLogs] = useState<BudgetLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [amount, setAmount] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [totalBudgets, setTotalBudgets] = useState(0);
  const [budgetPagination, setBudgetPagination] = useState<Pagination>({
    page: 1,
    limit: 4,
    total: 0,
    totalPages: 0,
  });
  const [logPagination, setLogPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [budgetToDelete, setBudgetToDelete] = useState<{ id: string; name: string } | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  // Generate next 12 months
  const getNext12Months = () => {
    const months = [];
    const today = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() + i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      months.push({
        value: `${year}-${month}`,
        label: date.toLocaleDateString('es-MX', {
          year: 'numeric',
          month: 'long',
        }),
      });
    }
    return months;
  };

  const months = getNext12Months();

  useEffect(() => {
    loadBudgets();
    loadLogs();
  }, [budgetPagination.page, logPagination.page]);

  const loadBudgets = async () => {
    try {
      const response = await fetch(
        `/api/budgets?page=${budgetPagination.page}&limit=${budgetPagination.limit}`
      );
      const data = await response.json();
      if (data.success) {
        setBudgets(data.data.budgets);
        setTotalBudgets(data.data.total);
        setBudgetPagination(data.data.pagination);
      }
    } catch (error) {
      showToast('Error al cargar presupuestos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    try {
      const response = await fetch(
        `/api/budgets/logs?page=${logPagination.page}&limit=${logPagination.limit}`
      );
      const data = await response.json();
      if (data.success) {
        setLogs(data.data.logs);
        setLogPagination(data.data.pagination);
      }
    } catch (error) {
      console.error('Error al cargar logs:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedMonth || !amount) {
      showToast('Por favor completa todos los campos', 'warning');
      return;
    }

    const numAmount = parseFloat(amount);
    if (numAmount <= 0) {
      showToast('El monto debe ser mayor a cero', 'error');
      return;
    }

    try {
      setLoading(true);

      if (editingId) {
        // Update
        const response = await fetch(`/api/budgets/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: numAmount }),
        });

        const data = await response.json();

        if (data.success) {
          showToast('Presupuesto actualizado exitosamente', 'success');
          setEditingId(null);
          setAmount('');
          setSelectedMonth('');
          loadBudgets();
          loadLogs();
        } else {
          showToast(data.error || 'Error al actualizar', 'error');
        }
      } else {
        // Create
        const response = await fetch('/api/budgets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: numAmount,
            month: selectedMonth,
          }),
        });

        const data = await response.json();

        if (data.success) {
          showToast(data.message || 'Presupuesto creado exitosamente', 'success');
          setAmount('');
          setSelectedMonth('');
          loadBudgets();
          loadLogs();
        } else {
          showToast(data.error || 'Error al crear', 'error');
        }
      }
    } catch (error) {
      showToast('Error de conexión', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingId(budget.id);
    setAmount(budget.amount.toString());
    const month = budget.start_date.substring(0, 7); // YYYY-MM
    setSelectedMonth(month);
  };

  const handleDelete = (budget: Budget) => {
    const month = new Date(budget.start_date + 'T00:00:00').toLocaleDateString(
      'es-MX',
      {
        year: 'numeric',
        month: 'long',
      }
    );
    setBudgetToDelete({ id: budget.id, name: month });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!budgetToDelete) return;

    try {
      setDeleting(true);
      const response = await fetch(`/api/budgets/${budgetToDelete.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showToast('Presupuesto eliminado exitosamente', 'success');
        setDeleteDialogOpen(false);
        setBudgetToDelete(null);
        loadBudgets();
        loadLogs();
      } else {
        showToast(data.error || 'Error al eliminar', 'error');
      }
    } catch (error) {
      showToast('Error de conexión', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setBudgetToDelete(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setAmount('');
    setSelectedMonth('');
  };

  const formatLogAction = (log: BudgetLog) => {
    const monthName = new Date(log.month + '-01').toLocaleDateString('es-MX', {
      month: 'long',
      year: 'numeric',
    });

    switch (log.action) {
      case 'created':
        return `Creó presupuesto de ${monthName} por $${log.new_amount?.toFixed(2)}`;
      case 'updated':
        return `Actualizó ${monthName} de $${log.old_amount?.toFixed(2)} a $${log.new_amount?.toFixed(2)}`;
      case 'deleted':
        return `Eliminó presupuesto de ${monthName} ($${log.old_amount?.toFixed(2)})`;
      default:
        return 'Acción desconocida';
    }
  };

  const formatLogDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Presupuestos</h1>
        <p className="text-gray-600 mt-1">
          Configura y administra tus presupuestos mensuales
        </p>
      </div>

      {/* Total Budgets */}
      <Card className="bg-gradient-to-r from-indigo-500 to-purple-600">
        <CardContent className="p-6">
          <div className="text-white">
            <p className="text-sm font-medium opacity-90">Total Presupuestado</p>
            <p className="text-4xl font-bold mt-1">
              ${totalBudgets.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm opacity-75 mt-2">
              {budgetPagination.total} presupuesto(s) registrado(s)
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {editingId ? 'Editar Presupuesto' : 'Nuevo Presupuesto'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mes
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  disabled={editingId !== null}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                  required
                >
                  <option value="">Selecciona un mes</option>
                  {months.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Monto del Presupuesto"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="5000.00"
                required
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  loading={loading}
                  disabled={!selectedMonth || !amount}
                  className="flex-1"
                >
                  {editingId ? 'Actualizar' : 'Crear Presupuesto'}
                </Button>
                {editingId && (
                  <Button type="button" variant="secondary" onClick={cancelEdit}>
                    Cancelar
                  </Button>
                )}
              </div>
            </form>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 <strong>Tip:</strong> Puedes registrar presupuestos hasta 12 meses
                por adelantado. Si registras el mismo mes dos veces, los montos se
                sumarán automáticamente.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle>Presupuestos Registrados</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && budgets.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Cargando...</p>
            ) : budgets.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No hay presupuestos registrados aún
              </p>
            ) : (
              <>
                <div className="space-y-3">
                  {budgets.map((budget) => {
                    const month = new Date(
                      budget.start_date + 'T00:00:00'
                    ).toLocaleDateString('es-MX', {
                      year: 'numeric',
                      month: 'long',
                    });

                    return (
                      <div
                        key={budget.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div>
                          <p className="font-semibold text-gray-800 capitalize">
                            {month}
                          </p>
                          <p className="text-2xl font-bold text-indigo-600">
                            $
                            {budget.amount.toLocaleString('es-MX', {
                              minimumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(budget)}
                            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(budget)}
                            className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {budgetPagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600">
                      Página {budgetPagination.page} de {budgetPagination.totalPages}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          setBudgetPagination((prev) => ({
                            ...prev,
                            page: prev.page - 1,
                          }))
                        }
                        disabled={budgetPagination.page === 1}
                        className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Anterior
                      </button>
                      <button
                        onClick={() =>
                          setBudgetPagination((prev) => ({
                            ...prev,
                            page: prev.page + 1,
                          }))
                        }
                        disabled={
                          budgetPagination.page === budgetPagination.totalPages
                        }
                        className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>📊 Historial de Modificaciones (Esta Semana)</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay actividad registrada esta semana
            </p>
          ) : (
            <>
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-2xl">
                      {log.action === 'created' && '➕'}
                      {log.action === 'updated' && '✏️'}
                      {log.action === 'deleted' && '🗑️'}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {formatLogAction(log)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatLogDate(log.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Log Pagination */}
              {logPagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    Página {logPagination.page} de {logPagination.totalPages} (
                    {logPagination.total} acciones)
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        setLogPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                      }
                      disabled={logPagination.page === 1}
                      className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Anterior
                    </button>
                    <button
                      onClick={() =>
                        setLogPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                      }
                      disabled={logPagination.page === logPagination.totalPages}
                      className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Eliminar Presupuesto"
        message={`¿Estás seguro de que deseas eliminar el presupuesto de ${budgetToDelete?.name}? Esta acción no se puede deshacer.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
