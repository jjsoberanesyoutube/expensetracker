import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-500 to-secondary-500">
      <div className="text-center text-white px-4">
        <h1 className="text-6xl font-bold mb-4">💸 ExpenseApp</h1>
        <p className="text-xl mb-8">
          Gestiona tus gastos con inteligencia artificial
        </p>
        <div className="space-x-4">
          <Link
            href="/login"
            className="inline-block bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Iniciar Sesión
          </Link>
          <Link
            href="/register"
            className="inline-block bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors"
          >
            Registrarse
          </Link>
        </div>
      </div>
    </div>
  );
}
