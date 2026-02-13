interface BudgetProgressProps {
  name: string;
  spent: number;
  total: number;
}

export function BudgetProgress({ name, spent, total }: BudgetProgressProps) {
  const percentage = Math.min((spent / total) * 100, 100);
  const isOverBudget = spent > total;
  const isWarning = percentage >= 80 && !isOverBudget;

  const getColor = () => {
    if (isOverBudget) return 'bg-red-500';
    if (isWarning) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{name}</span>
        <span className="text-sm text-gray-600">
          ${spent.toFixed(2)} / ${total.toFixed(2)}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`${getColor()} h-2.5 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {isOverBudget && (
        <p className="text-xs text-red-600 mt-1">
          ¡Has excedido el presupuesto por ${(spent - total).toFixed(2)}!
        </p>
      )}
      {isWarning && (
        <p className="text-xs text-yellow-600 mt-1">
          Estás cerca del límite ({percentage.toFixed(0)}%)
        </p>
      )}
    </div>
  );
}
