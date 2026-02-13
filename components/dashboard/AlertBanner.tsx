import Link from 'next/link';

interface AlertBannerProps {
  title: string;
  message: string;
  variant?: 'warning' | 'info' | 'danger';
  action?: {
    text: string;
    href: string;
  };
}

export function AlertBanner({
  title,
  message,
  variant = 'warning',
  action,
}: AlertBannerProps) {
  const colors = {
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    danger: 'bg-red-50 border-red-200 text-red-800',
  };

  const iconColors = {
    warning: 'text-yellow-600',
    info: 'text-blue-600',
    danger: 'text-red-600',
  };

  const icons = {
    warning: '⚠️',
    info: 'ℹ️',
    danger: '🚨',
  };

  const buttonColors = {
    warning: 'bg-yellow-600 hover:bg-yellow-700',
    info: 'bg-blue-600 hover:bg-blue-700',
    danger: 'bg-red-600 hover:bg-red-700',
  };

  return (
    <div
      className={`${colors[variant]} border rounded-lg p-4 flex items-start gap-3`}
    >
      <span className={`${iconColors[variant]} mt-1 text-xl flex-shrink-0`}>
        {icons[variant]}
      </span>
      <div className="flex-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm mt-1">{message}</p>
      </div>
      {action && (
        <Link
          href={action.href}
          className={`${buttonColors[variant]} px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors flex-shrink-0`}
        >
          {action.text}
        </Link>
      )}
    </div>
  );
}
