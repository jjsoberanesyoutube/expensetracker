import { createClient } from '@/lib/supabase/server';

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Perfil</h1>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Email</label>
            <p className="text-lg text-gray-800">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">
              Usuario desde
            </label>
            <p className="text-lg text-gray-800">
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString('es-MX')
                : 'N/A'}
            </p>
          </div>
          <div className="pt-4 border-t">
            <p className="text-gray-600 text-sm">
              Configuración de perfil en desarrollo. Próximamente podrás
              actualizar tu información y preferencias.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
