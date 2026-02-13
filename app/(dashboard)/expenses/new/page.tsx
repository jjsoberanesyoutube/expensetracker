import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ExpenseForm } from '@/components/expenses/ExpenseForm';

export default function NewExpensePage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Nuevo Gasto</h1>

      <Card>
        <CardHeader>
          <CardTitle>Procesar con IA</CardTitle>
        </CardHeader>
        <CardContent>
          <ExpenseForm />
        </CardContent>
      </Card>
    </div>
  );
}
