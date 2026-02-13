interface StatCardProps {
  title: string;
  value: string;
  icon: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  iconBgColor?: string;
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  iconBgColor = 'text-blue-500',
}: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-2">
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        <span className={`text-xl ${iconBgColor}`}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      {trend && (
        <p
          className={`text-xs mt-1 ${
            trend.isPositive ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {trend.isPositive ? '↓' : '↑'} {trend.value}
        </p>
      )}
    </div>
  );
}
