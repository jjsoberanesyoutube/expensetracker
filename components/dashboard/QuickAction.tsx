import Link from 'next/link';
import { Button } from '@/components/ui/Button';

interface QuickActionProps {
  title: string;
  description: string;
  buttonText: string;
  href: string;
}

export function QuickAction({
  title,
  description,
  buttonText,
  href,
}: QuickActionProps) {
  return (
    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-sm p-6 text-white">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold mb-1">{title}</h3>
          <p className="text-indigo-100">{description}</p>
        </div>
        <Link href={href}>
          <Button
            variant="secondary"
            className="bg-white text-indigo-600 hover:bg-gray-100 whitespace-nowrap"
          >
            {buttonText}
          </Button>
        </Link>
      </div>
    </div>
  );
}
