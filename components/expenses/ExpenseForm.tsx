'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { ParsedExpense } from '@/lib/gemini/parser';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';

export function ExpenseForm() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState<ParsedExpense[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleProcess = async () => {
    if (!text.trim()) {
      setError('Por favor escribe un gasto');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (data.success) {
        setExpenses(data.expenses);
      } else {
        setError(data.error || 'Error al procesar');
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('[ExpenseForm] Guardando gastos:', expenses);

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses }),
      });

      console.log('[ExpenseForm] Response status:', response.status);
      const data = await response.json();
      console.log('[ExpenseForm] Response data:', data);

      if (data.success) {
        setText('');
        setExpenses([]);
        showToast(`${data.data.created} gasto(s) guardado(s) exitosamente`, 'success');
      } else {
        console.error('[ExpenseForm] Error en respuesta:', data.error);
        setError(data.error || 'Error al guardar');
      }
    } catch (err) {
      console.error('[ExpenseForm] Error al guardar:', err);
      setError(`Error al guardar: ${err instanceof Error ? err.message : 'Error desconocido'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">
          Describe tus gastos
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ej: Compré café por $45 y tacos por $80"
          rows={4}
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
          disabled={loading}
        />
        <p className="text-xs text-gray-500 mt-1">
          💡 Puedes escribir múltiples gastos separados por &quot;y&quot;
        </p>
      </div>

      {error && (
        <div className="p-3 bg-danger-50 text-danger-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <Button
        onClick={handleProcess}
        loading={loading}
        disabled={!text.trim()}
        className="w-full"
      >
        🚀 Procesar con IA
      </Button>

      {expenses.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold">
            Gastos detectados ({expenses.length})
          </h3>
          <div className="space-y-2">
            {expenses.map((expense, index) => (
              <Card key={index} padding="sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-gray-500">{expense.category}</p>
                  </div>
                  <p className="text-lg font-bold text-primary-600">
                    ${expense.amount.toFixed(2)}
                  </p>
                </div>
              </Card>
            ))}
          </div>
          <Button onClick={handleSave} className="w-full">
            Guardar Gastos
          </Button>
        </div>
      )}
    </div>
  );
}
