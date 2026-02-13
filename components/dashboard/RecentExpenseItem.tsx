interface RecentExpenseItemProps {
  description: string;
  category: string;
  amount: number;
  date: string;
}

const categoryIcons: Record<string, string> = {
  Alimentos: '🍔',
  Transporte: '🚗',
  Compras: '🛒',
  Entretenimiento: '🎬',
  Salud: '⚕️',
  Educación: '📚',
  Servicios: '🔧',
  Hogar: '🏠',
  Ropa: '👕',
  Otros: '📦',
};

export function RecentExpenseItem({
  description,
  category,
  amount,
  date,
}: RecentExpenseItemProps) {
  const icon = categoryIcons[category] || '📦';
  const formattedDate = new Date(date).toLocaleDateString('es-MX', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className="flex items-center gap-3 flex-1">
        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl">
          {icon}
        </div>
        <div className="flex-1">
          <p className="font-medium text-gray-800">{description}</p>
          <p className="text-sm text-gray-500">
            {category} • {formattedDate}
          </p>
        </div>
      </div>
      <p className="text-lg font-semibold text-gray-800">
        ${amount.toFixed(2)}
      </p>
    </div>
  );
}
