# ExpenseApp - Sistema de Registro de Gastos con IA

Sistema web de gestión de gastos personales que utiliza IA (Gemini) para interpretar entradas de texto natural, extraer gastos múltiples, categorizarlos automáticamente y proporcionar visualizaciones.

## Stack Tecnológico

- **Frontend:** Next.js 15 + TypeScript + Tailwind CSS
- **Backend:** Next.js API Routes + Supabase (PostgreSQL)
- **IA:** Google Gemini API (gemini-1.5-pro)
- **Autenticación:** Supabase Auth
- **Gráficas:** Recharts
- **Validación:** Zod

## Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# Ejecutar en modo desarrollo
npm run dev
```

## Variables de Entorno

Necesitas configurar las siguientes variables en `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` - URL de tu proyecto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Clave pública de Supabase
- `SUPABASE_SERVICE_ROLE_KEY` - Clave de servicio de Supabase (mantener secreta)
- `GEMINI_API_KEY` - API key de Google Gemini

## Configuración de Supabase

1. Crear proyecto en [Supabase](https://supabase.com)
2. Ejecutar los scripts SQL de la carpeta `docs/`
3. Configurar autenticación por email
4. Copiar las credenciales a `.env.local`

## Características

- ✅ Procesamiento de texto natural con IA
- ✅ Extracción automática de múltiples gastos
- ✅ Categorización inteligente
- ✅ Dashboard con visualizaciones
- ✅ Gestión de presupuestos
- ✅ Exportación de reportes CSV
- ✅ Alertas de límites de gasto

## Estructura del Proyecto

```
expense-tracker/
├── app/                    # App Router de Next.js
│   ├── (auth)/            # Rutas de autenticación
│   ├── (dashboard)/       # Rutas del dashboard
│   └── api/               # API Routes
├── components/            # Componentes React
├── lib/                   # Utilidades y configuración
├── utils/                 # Funciones helper
└── docs/                  # Documentación
```

## Documentación

Ver `docs/expense-tracker-complete-spec.md` para especificaciones completas.

## Desarrollo

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Lint
npm run lint

# Format
npm run format
```

## Licencia

MIT
