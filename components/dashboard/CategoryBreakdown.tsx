interface CategoryBreakdownProps {
  name: string;
  icon: string;
  amount: number;
  total: number;
  color: string;
}

export function CategoryBreakdown({
  name,
  icon,
  amount,
  total,
  color,
}: CategoryBreakdownProps) {
  const percentage = ((amount / total) * 100).toFixed(1);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span className="text-sm font-medium text-gray-700">{name}</span>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-800">
            ${amount.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500">{percentage}%</p>
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
