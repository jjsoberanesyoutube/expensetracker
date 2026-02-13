# Especificación Técnica Completa: Sistema de Registro de Gastos con IA

**Versión**: 2.0  
**Fecha**: Febrero 2026  
**Autor**: John  
**Stack**: Next.js 14 + Supabase + TypeScript + Gemini API

---

## Tabla de Contenidos

1. [Resumen Ejecutivo](#1-resumen-ejecutivo)
2. [Requisitos Funcionales Definidos](#2-requisitos-funcionales-definidos)
3. [Arquitectura del Sistema](#3-arquitectura-del-sistema)
4. [Modelo de Datos Completo](#4-modelo-de-datos-completo)
5. [Módulos y Desglose de Funcionalidades](#5-módulos-y-desglose-de-funcionalidades)
6. [Historias de Usuario](#6-historias-de-usuario)
7. [Plan de Desarrollo por Sprints](#7-plan-de-desarrollo-por-sprints)
8. [Especificación de APIs](#8-especificación-de-apis)
9. [Componentes y UI](#9-componentes-y-ui)
10. [Seguridad y Validación](#10-seguridad-y-validación)
11. [Testing](#11-testing)
12. [Despliegue](#12-despliegue)

---

## 1. Resumen Ejecutivo

### 1.1 Propósito
Sistema web de gestión de gastos personales que utiliza IA (Gemini) para interpretar entradas de texto natural, extraer gastos múltiples, categorizarlos automáticamente, y proporcionar visualizaciones, presupuestos, y alertas para ayudar al usuario a controlar sus finanzas.

### 1.2 Objetivos del Sistema
- ✅ Registro rápido de gastos mediante lenguaje natural
- ✅ Procesamiento inteligente con IA para extracción de múltiples gastos
- ✅ Categorización automática de gastos
- ✅ Gestión de presupuestos (semanal, mensual, anual)
- ✅ Visualización con gráficas semanales e historial
- ✅ Exportación de reportes mensuales en CSV
- ✅ Alertas y recordatorios de límites de gasto
- ✅ Diseño responsive mobile-first
- ✅ Seguridad y privacidad de datos financieros

### 1.3 Stack Tecnológico
| Capa | Tecnología | Versión |
|------|-----------|---------|
| Framework | Next.js | 14.x |
| Lenguaje | TypeScript | 5.x |
| Base de Datos | Supabase (PostgreSQL) | Latest |
| Autenticación | Supabase Auth | Built-in |
| IA | Google Gemini API | gemini-pro |
| Estilos | Tailwind CSS | 3.x |
| Gráficas | Recharts | 2.x |
| Validación | Zod | 3.x |
| Testing | Jest + React Testing Library | Latest |

---

## 2. Requisitos Funcionales Definidos

### 2.1 Gestión de Gastos (CRUD)
| Req ID | Requisito | Prioridad | Sprint |
|--------|-----------|-----------|--------|
| RF-01 | Crear gastos mediante texto natural | Alta | 2 |
| RF-02 | Procesar múltiples gastos en un solo texto | Alta | 2 |
| RF-03 | Editar gastos existentes | Alta | 3 |
| RF-04 | Eliminar gastos | Alta | 3 |
| RF-05 | Visualizar lista de gastos con filtros | Media | 3 |
| RF-06 | Corrección manual cuando IA falla | Alta | 2 |

### 2.2 Categorización y Análisis
| Req ID | Requisito | Prioridad | Sprint |
|--------|-----------|-----------|--------|
| RF-07 | Categorización automática por IA | Alta | 2 |
| RF-08 | Categorías predefinidas (Alimentos, Transporte, etc.) | Alta | 2 |
| RF-09 | Gráfica semanal de gastos por categoría | Media | 4 |
| RF-10 | Selector de semanas para historial | Media | 4 |
| RF-11 | Total de gastos por periodo | Alta | 3 |

### 2.3 Presupuestos
| Req ID | Requisito | Prioridad | Sprint |
|--------|-----------|-----------|--------|
| RF-12 | Configurar presupuesto semanal | Media | 5 |
| RF-13 | Configurar presupuesto mensual | Media | 5 |
| RF-14 | Configurar presupuesto anual | Baja | 5 |
| RF-15 | Alertas al alcanzar 80% del presupuesto | Media | 5 |
| RF-16 | Alerta al exceder presupuesto | Alta | 5 |

### 2.4 Reportes y Exportación
| Req ID | Requisito | Prioridad | Sprint |
|--------|-----------|-----------|--------|
| RF-17 | Exportar reporte mensual en CSV | Media | 6 |
| RF-18 | Incluir totales por categoría en reporte | Media | 6 |
| RF-19 | Filtrar reporte por rango de fechas | Baja | 6 |

### 2.5 Autenticación y Perfil
| Req ID | Requisito | Prioridad | Sprint |
|--------|-----------|-----------|--------|
| RF-20 | Registro con email/password | Alta | 1 |
| RF-21 | Login con email/password | Alta | 1 |
| RF-22 | Logout | Alta | 1 |
| RF-23 | Recuperación de contraseña | Media | 1 |
| RF-24 | Perfil de usuario (nombre, email) | Baja | 5 |
| RF-25 | Privacidad: solo usuario ve sus gastos | Alta | 1 |

### 2.6 UX y Responsive
| Req ID | Requisito | Prioridad | Sprint |
|--------|-----------|-----------|--------|
| RF-26 | Diseño responsive mobile-first | Alta | Todos |
| RF-27 | Interfaz intuitiva y minimalista | Alta | Todos |
| RF-28 | Feedback visual en operaciones | Media | Todos |

---

## 3. Arquitectura del Sistema

### 3.1 Diagrama de Alto Nivel

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENTE (Browser)                        │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Next.js App (React + TypeScript)                     │  │
│  │  - App Router                                         │  │
│  │  - Server Components                                  │  │
│  │  - Client Components                                  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   SERVIDOR (Vercel Edge)                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  API Routes                                           │  │
│  │  - /api/gemini/parse (POST)                          │  │
│  │  - /api/expenses (GET, POST, PUT, DELETE)            │  │
│  │  - /api/budgets (GET, POST, PUT)                     │  │
│  │  - /api/reports/export (GET)                         │  │
│  │  - /api/stats (GET)                                  │  │
│  └───────────────────────────────────────────────────────┘  │
│                              ↓                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Middleware & Security                                │  │
│  │  - Auth verification                                  │  │
│  │  - Input validation (Zod)                            │  │
│  │  - Rate limiting                                     │  │
│  │  - Sanitization                                      │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
            ↓                                    ↓
┌─────────────────────────┐       ┌─────────────────────────┐
│   Supabase              │       │   Gemini API            │
│   - PostgreSQL          │       │   - Text parsing        │
│   - Auth                │       │   - Categorization      │
│   - RLS                 │       │   - Multiple extracts   │
└─────────────────────────┘       └─────────────────────────┘
```

### 3.2 Estructura de Carpetas Completa

```
expense-tracker/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Home con resumen y alertas
│   │   ├── expenses/
│   │   │   ├── page.tsx              # Lista de gastos
│   │   │   ├── new/
│   │   │   │   └── page.tsx          # Formulario nuevo gasto
│   │   │   └── [id]/
│   │   │       └── page.tsx          # Editar gasto
│   │   ├── analytics/
│   │   │   └── page.tsx              # Gráficas semanales
│   │   ├── budgets/
│   │   │   └── page.tsx              # Configuración presupuestos
│   │   ├── reports/
│   │   │   └── page.tsx              # Exportar reportes
│   │   ├── profile/
│   │   │   └── page.tsx              # Perfil usuario
│   │   └── layout.tsx                # Layout con sidebar
│   ├── api/
│   │   ├── gemini/
│   │   │   └── parse/
│   │   │       └── route.ts          # Procesar texto con Gemini
│   │   ├── expenses/
│   │   │   ├── route.ts              # GET, POST expenses
│   │   │   └── [id]/
│   │   │       └── route.ts          # PUT, DELETE expense
│   │   ├── budgets/
│   │   │   ├── route.ts              # GET, POST budgets
│   │   │   └── [id]/
│   │   │       └── route.ts          # PUT budget
│   │   ├── stats/
│   │   │   ├── weekly/
│   │   │   │   └── route.ts          # Estadísticas semanales
│   │   │   └── summary/
│   │   │       └── route.ts          # Resumen general
│   │   └── reports/
│   │       └── export/
│   │           └── route.ts          # Exportar CSV
│   ├── error.tsx
│   ├── loading.tsx
│   ├── layout.tsx
│   └── page.tsx                      # Landing page
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── ForgotPasswordForm.tsx
│   ├── expenses/
│   │   ├── ExpenseForm.tsx           # Formulario con input IA
│   │   ├── ExpenseList.tsx           # Lista con filtros
│   │   ├── ExpenseItem.tsx           # Card individual
│   │   ├── ExpenseEditDialog.tsx     # Modal de edición
│   │   └── CategoryBadge.tsx         # Badge de categoría
│   ├── analytics/
│   │   ├── WeeklyChart.tsx           # Gráfica semanal
│   │   ├── WeekSelector.tsx          # Selector de semanas
│   │   └── CategoryBreakdown.tsx     # Desglose por categoría
│   ├── budgets/
│   │   ├── BudgetCard.tsx            # Card de presupuesto
│   │   ├── BudgetForm.tsx            # Formulario config
│   │   ├── BudgetProgress.tsx        # Barra de progreso
│   │   └── BudgetAlert.tsx           # Alerta de límite
│   ├── dashboard/
│   │   ├── StatsCards.tsx            # Cards con métricas
│   │   ├── RecentExpenses.tsx        # Últimos gastos
│   │   ├── BudgetSummary.tsx         # Resumen presupuestos
│   │   └── AlertsPanel.tsx           # Panel de alertas
│   ├── reports/
│   │   ├── ExportButton.tsx          # Botón exportar CSV
│   │   └── DateRangeSelector.tsx     # Selector de fechas
│   ├── layout/
│   │   ├── Sidebar.tsx               # Navegación
│   │   ├── Header.tsx                # Header con usuario
│   │   ├── MobileNav.tsx             # Nav mobile
│   │   └── Footer.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Card.tsx
│       ├── Badge.tsx
│       ├── Dialog.tsx
│       ├── Select.tsx
│       ├── Alert.tsx
│       └── Spinner.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                 # Cliente para componentes
│   │   ├── server.ts                 # Cliente para servidor
│   │   └── admin.ts                  # Service role client
│   ├── gemini/
│   │   ├── client.ts                 # Cliente Gemini
│   │   ├── parser.ts                 # Parseo de respuestas
│   │   └── prompts.ts                # Prompts optimizados
│   ├── services/
│   │   ├── expenses.service.ts       # Lógica de negocio gastos
│   │   ├── budgets.service.ts        # Lógica de negocio presupuestos
│   │   ├── stats.service.ts          # Cálculos estadísticos
│   │   └── export.service.ts         # Generación de reportes
│   ├── types/
│   │   ├── database.types.ts         # Tipos generados de Supabase
│   │   ├── expense.types.ts
│   │   ├── budget.types.ts
│   │   ├── stats.types.ts
│   │   └── api.types.ts
│   └── hooks/
│       ├── useExpenses.ts
│       ├── useBudgets.ts
│       ├── useStats.ts
│       └── useAuth.ts
├── utils/
│   ├── security.ts                   # Validación y sanitización
│   ├── formatters.ts                 # Formateo de números, fechas
│   ├── validators.ts                 # Schemas Zod
│   ├── dates.ts                      # Utilidades de fechas
│   ├── logger.ts                     # Sistema de logs
│   └── constants.ts                  # Constantes globales
├── __tests__/
│   ├── components/
│   ├── lib/
│   └── utils/
├── public/
│   ├── icons/
│   └── images/
├── middleware.ts                     # Protección de rutas
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── .env.local
```

---

## 4. Modelo de Datos Completo

### 4.1 Diagrama Entidad-Relación

```
┌─────────────────┐
│   auth.users    │ (Supabase Auth - Built-in)
│─────────────────│
│ id (UUID) PK    │
│ email           │
│ created_at      │
└─────────────────┘
         │
         │ 1:N
         ↓
┌─────────────────┐         ┌──────────────────┐
│    expenses     │         │   categories     │
│─────────────────│         │──────────────────│
│ id (UUID) PK    │         │ id (UUID) PK     │
│ user_id FK      │───N:1───│ name             │
│ original_text   │         │ icon             │
│ concept         │         │ color            │
│ amount          │         │ is_system        │
│ currency        │         └──────────────────┘
│ category_id FK  │
│ created_at      │
│ updated_at      │
└─────────────────┘
         │
         │ N:1
         ↓
┌─────────────────┐
│    budgets      │
│─────────────────│
│ id (UUID) PK    │
│ user_id FK      │
│ period_type     │ (weekly, monthly, yearly)
│ amount          │
│ start_date      │
│ end_date        │
│ is_active       │
│ created_at      │
│ updated_at      │
└─────────────────┘
```

### 4.2 Script SQL Completo

```sql
-- ============================================================================
-- EXTENSIONES
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLA: categories
-- ============================================================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  icon VARCHAR(50) DEFAULT '💰',
  color VARCHAR(7) DEFAULT '#3B82F6',
  is_system BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar categorías predefinidas del sistema
INSERT INTO categories (name, icon, color, is_system) VALUES
  ('Alimentos', '🍔', '#10B981', true),
  ('Transporte', '🚗', '#3B82F6', true),
  ('Salud', '⚕️', '#EF4444', true),
  ('Entretenimiento', '🎮', '#8B5CF6', true),
  ('Educación', '📚', '#F59E0B', true),
  ('Hogar', '🏠', '#6366F1', true),
  ('Ropa', '👕', '#EC4899', true),
  ('Servicios', '💡', '#14B8A6', true),
  ('Otros', '📦', '#6B7280', true);

-- RLS en categories (lectura pública)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are viewable by everyone"
  ON categories FOR SELECT
  USING (true);

-- ============================================================================
-- TABLA: expenses
-- ============================================================================
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  original_text TEXT NOT NULL,
  concept VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'MXN',
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints de seguridad
  CONSTRAINT amount_positive CHECK (amount > 0),
  CONSTRAINT concept_not_empty CHECK (LENGTH(TRIM(concept)) > 0),
  CONSTRAINT currency_format CHECK (currency ~ '^[A-Z]{3}$')
);

-- Índices para performance
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_created_at ON expenses(created_at DESC);
CREATE INDEX idx_expenses_category_id ON expenses(category_id);
CREATE INDEX idx_expenses_user_created ON expenses(user_id, created_at DESC);

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS en expenses
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own expenses"
  ON expenses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses"
  ON expenses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses"
  ON expenses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses"
  ON expenses FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- TABLA: budgets
-- ============================================================================
CREATE TYPE budget_period AS ENUM ('weekly', 'monthly', 'yearly');

CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  period_type budget_period NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT amount_positive_budget CHECK (amount > 0),
  CONSTRAINT end_after_start CHECK (end_date >= start_date),
  CONSTRAINT unique_active_period UNIQUE (user_id, period_type, is_active)
);

-- Índices para budgets
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_period_type ON budgets(period_type);
CREATE INDEX idx_budgets_is_active ON budgets(is_active);

-- Trigger para updated_at en budgets
CREATE TRIGGER update_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS en budgets
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budgets"
  ON budgets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets"
  ON budgets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets"
  ON budgets FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets"
  ON budgets FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- FUNCIONES Y VISTAS ÚTILES
-- ============================================================================

-- Función: Obtener total de gastos por periodo
CREATE OR REPLACE FUNCTION get_expenses_total(
  p_user_id UUID,
  p_start_date TIMESTAMP WITH TIME ZONE,
  p_end_date TIMESTAMP WITH TIME ZONE
)
RETURNS DECIMAL(10, 2) AS $$
BEGIN
  RETURN (
    SELECT COALESCE(SUM(amount), 0)
    FROM expenses
    WHERE user_id = p_user_id
      AND created_at >= p_start_date
      AND created_at <= p_end_date
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Vista: Gastos con información de categoría
CREATE OR REPLACE VIEW expenses_with_category AS
SELECT
  e.id,
  e.user_id,
  e.original_text,
  e.concept,
  e.amount,
  e.currency,
  e.created_at,
  e.updated_at,
  c.id as category_id,
  c.name as category_name,
  c.icon as category_icon,
  c.color as category_color
FROM expenses e
LEFT JOIN categories c ON e.category_id = c.id;

-- Vista: Presupuestos activos con progreso
CREATE OR REPLACE VIEW active_budgets_with_progress AS
SELECT
  b.id,
  b.user_id,
  b.period_type,
  b.amount as budget_amount,
  b.start_date,
  b.end_date,
  b.is_active,
  COALESCE(SUM(e.amount), 0) as spent_amount,
  CASE
    WHEN b.amount > 0 THEN (COALESCE(SUM(e.amount), 0) / b.amount * 100)
    ELSE 0
  END as progress_percentage
FROM budgets b
LEFT JOIN expenses e ON
  e.user_id = b.user_id
  AND e.created_at >= b.start_date::timestamp
  AND e.created_at <= (b.end_date::timestamp + interval '1 day' - interval '1 second')
WHERE b.is_active = true
GROUP BY b.id, b.user_id, b.period_type, b.amount, b.start_date, b.end_date, b.is_active;
```

### 4.3 Tipos TypeScript

```typescript
// /lib/types/database.types.ts

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          icon: string
          color: string
          is_system: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon?: string
          color?: string
          is_system?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          icon?: string
          color?: string
          is_system?: boolean
          created_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          user_id: string
          original_text: string
          concept: string
          amount: number
          currency: string
          category_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          original_text: string
          concept: string
          amount: number
          currency?: string
          category_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          original_text?: string
          concept?: string
          amount?: number
          currency?: string
          category_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          period_type: 'weekly' | 'monthly' | 'yearly'
          amount: number
          start_date: string
          end_date: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          period_type: 'weekly' | 'monthly' | 'yearly'
          amount: number
          start_date: string
          end_date: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          period_type?: 'weekly' | 'monthly' | 'yearly'
          amount?: number
          start_date?: string
          end_date?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      expenses_with_category: {
        Row: {
          id: string
          user_id: string
          original_text: string
          concept: string
          amount: number
          currency: string
          created_at: string
          updated_at: string
          category_id: string | null
          category_name: string | null
          category_icon: string | null
          category_color: string | null
        }
      }
      active_budgets_with_progress: {
        Row: {
          id: string
          user_id: string
          period_type: 'weekly' | 'monthly' | 'yearly'
          budget_amount: number
          start_date: string
          end_date: string
          is_active: boolean
          spent_amount: number
          progress_percentage: number
        }
      }
    }
  }
}
```

---

## 5. Módulos y Desglose de Funcionalidades

### Módulo 1: Autenticación y Seguridad

**Objetivo**: Sistema seguro de registro, login y protección de rutas.

#### Tareas
1. **AUTH-01**: Configurar Supabase Auth
   - Crear proyecto en Supabase
   - Habilitar email/password authentication
   - Configurar email templates
   - **Estimación**: 2 horas

2. **AUTH-02**: Página de Registro
   - Formulario con validación (email, password)
   - Envío de email de confirmación
   - Manejo de errores
   - **Estimación**: 4 horas

3. **AUTH-03**: Página de Login
   - Formulario de login
   - Manejo de sesión
   - Redirección a dashboard
   - **Estimación**: 3 horas

4. **AUTH-04**: Recuperación de contraseña
   - Formulario de solicitud
   - Email de reset
   - Página de cambio de contraseña
   - **Estimación**: 3 horas

5. **AUTH-05**: Middleware de protección
   - Verificar sesión en rutas protegidas
   - Redirección a login si no autenticado
   - **Estimación**: 2 horas

6. **AUTH-06**: Logout
   - Botón de logout en header
   - Limpiar sesión
   - Redirección a landing page
   - **Estimación**: 1 hora

**Total Módulo 1**: 15 horas

---

### Módulo 2: Gestión de Gastos (Core)

**Objetivo**: CRUD completo de gastos con procesamiento de IA.

#### Tareas

1. **EXP-01**: API Route para procesar texto con Gemini
   - Integrar Gemini API
   - Crear prompt optimizado para extracción múltiple
   - Parsear respuesta JSON
   - Validación de respuesta
   - **Estimación**: 6 horas

2. **EXP-02**: Componente ExpenseForm
   - Input de texto con autoexpand
   - Botón de envío
   - Loading state
   - Preview de gastos extraídos (antes de guardar)
   - **Estimación**: 5 horas

3. **EXP-03**: API Route para crear gastos
   - POST /api/expenses
   - Validación con Zod
   - Inserción en Supabase
   - Manejo de errores
   - **Estimación**: 3 horas

4. **EXP-04**: Componente ExpenseList
   - Listado de gastos con paginación
   - Filtro por fecha
   - Filtro por categoría
   - Ordenamiento
   - **Estimación**: 5 horas

5. **EXP-05**: Componente ExpenseItem
   - Card visual de gasto
   - Botones de editar/eliminar
   - Badge de categoría
   - **Estimación**: 3 horas

6. **EXP-06**: API Route para actualizar gasto
   - PUT /api/expenses/[id]
   - Validación
   - Actualización en Supabase
   - **Estimación**: 2 horas

7. **EXP-07**: API Route para eliminar gasto
   - DELETE /api/expenses/[id]
   - Confirmación
   - Eliminación en Supabase
   - **Estimación**: 2 horas

8. **EXP-08**: Página de edición de gasto
   - Formulario pre-poblado
   - Edición manual de campos
   - Guardar cambios
   - **Estimación**: 4 horas

9. **EXP-09**: Corrección manual cuando IA falla
   - Detectar confianza baja de Gemini
   - Mostrar formulario manual
   - Permitir split manual de texto
   - **Estimación**: 4 horas

**Total Módulo 2**: 34 horas

---

### Módulo 3: Categorización

**Objetivo**: Sistema de categorías predefinidas con asignación automática por IA.

#### Tareas

1. **CAT-01**: Seed de categorías del sistema
   - Ejecutar SQL de categorías predefinidas
   - Verificar en Supabase
   - **Estimación**: 1 hora

2. **CAT-02**: Actualizar prompt de Gemini para categorización
   - Incluir lista de categorías en prompt
   - Solicitar category_name en respuesta
   - **Estimación**: 2 horas

3. **CAT-03**: Mapeo de categoría en backend
   - Buscar category_id por nombre
   - Asignar a expense antes de insertar
   - Fallback a "Otros" si no encuentra
   - **Estimación**: 2 horas

4. **CAT-04**: Componente CategoryBadge
   - Badge visual con icon y color
   - Estilos responsive
   - **Estimación**: 2 horas

5. **CAT-05**: Filtro por categoría en ExpenseList
   - Dropdown de categorías
   - Actualizar query según selección
   - **Estimación**: 3 horas

**Total Módulo 3**: 10 horas

---

### Módulo 4: Visualización y Analytics

**Objetivo**: Gráficas semanales, selector de historial, estadísticas.

#### Tareas

1. **VIZ-01**: API Route para stats semanales
   - GET /api/stats/weekly
   - Parámetro: week_start_date
   - Retornar gastos por día y por categoría
   - **Estimación**: 4 horas

2. **VIZ-02**: Componente WeeklyChart
   - Integrar Recharts
   - Gráfica de barras por día
   - Colores por categoría
   - Responsive
   - **Estimación**: 5 horas

3. **VIZ-03**: Componente WeekSelector
   - Selector de semanas (prev/next)
   - Mostrar rango de fechas
   - Actualizar gráfica al cambiar
   - **Estimación**: 3 horas

4. **VIZ-04**: Página de Analytics
   - Layout con WeekSelector + WeeklyChart
   - Resumen de totales
   - **Estimación**: 3 horas

5. **VIZ-05**: Componente CategoryBreakdown
   - Gráfica de pie/donut
   - Porcentaje por categoría
   - **Estimación**: 4 horas

6. **VIZ-06**: API Route para summary general
   - GET /api/stats/summary
   - Total del mes actual
   - Total de la semana actual
   - Comparación con periodos anteriores
   - **Estimación**: 4 horas

7. **VIZ-07**: Componente StatsCards en Dashboard
   - Cards de métricas clave
   - Iconos y colores
   - **Estimación**: 3 horas

**Total Módulo 4**: 26 horas

---

### Módulo 5: Presupuestos y Alertas

**Objetivo**: Configurar presupuestos, calcular progreso, mostrar alertas.

#### Tareas

1. **BUD-01**: API Route para crear presupuesto
   - POST /api/budgets
   - Validación de periodo
   - Calcular start_date y end_date según tipo
   - Desactivar presupuesto anterior del mismo tipo
   - **Estimación**: 5 horas

2. **BUD-02**: API Route para obtener presupuestos
   - GET /api/budgets
   - Retornar presupuestos activos con progreso
   - Usar vista active_budgets_with_progress
   - **Estimación**: 3 horas

3. **BUD-03**: Página de configuración de presupuestos
   - Formulario para cada tipo (semanal, mensual, anual)
   - Mostrar presupuestos actuales
   - **Estimación**: 5 horas

4. **BUD-04**: Componente BudgetCard
   - Mostrar monto del presupuesto
   - Mostrar monto gastado
   - Barra de progreso
   - **Estimación**: 4 horas

5. **BUD-05**: Componente BudgetProgress
   - Barra de progreso visual
   - Cambio de color según porcentaje (verde, amarillo, rojo)
   - **Estimación**: 2 horas

6. **BUD-06**: Sistema de alertas en Dashboard
   - Calcular si algún presupuesto está >= 80%
   - Mostrar alerta visual
   - **Estimación**: 4 horas

7. **BUD-07**: Componente BudgetAlert
   - Alert de Tailwind
   - Mensaje personalizado por nivel
   - Botón para ir a presupuestos
   - **Estimación**: 2 horas

8. **BUD-08**: API Route para actualizar presupuesto
   - PUT /api/budgets/[id]
   - Permitir cambiar monto
   - Recalcular fechas si cambia periodo
   - **Estimación**: 3 horas

**Total Módulo 5**: 28 horas

---

### Módulo 6: Reportes y Exportación

**Objetivo**: Exportar reportes mensuales en CSV.

#### Tareas

1. **REP-01**: API Route para exportar CSV
   - GET /api/reports/export
   - Parámetros: month, year
   - Generar CSV con todos los gastos del mes
   - Incluir totales por categoría
   - **Estimación**: 5 horas

2. **REP-02**: Página de Reportes
   - Selector de mes/año
   - Botón de exportar
   - Preview de datos
   - **Estimación**: 4 horas

3. **REP-03**: Componente ExportButton
   - Trigger de descarga
   - Loading state
   - **Estimación**: 2 horas

4. **REP-04**: Componente DateRangeSelector
   - Selector de rango de fechas
   - Validación de rango
   - **Estimación**: 3 horas

**Total Módulo 6**: 14 horas

---

### Módulo 7: Dashboard y Navegación

**Objetivo**: Dashboard principal con resumen, alertas, navegación completa.

#### Tareas

1. **DASH-01**: Componente Sidebar
   - Links a todas las páginas
   - Highlight de página activa
   - Responsive (hamburger en mobile)
   - **Estimación**: 5 horas

2. **DASH-02**: Componente Header
   - Logo
   - Nombre de usuario
   - Botón de logout
   - **Estimación**: 3 horas

3. **DASH-03**: Layout de Dashboard
   - Grid con sidebar + main content
   - Responsive
   - **Estimación**: 3 horas

4. **DASH-04**: Página de Dashboard (home)
   - StatsCards
   - BudgetSummary
   - AlertsPanel
   - RecentExpenses (últimos 5)
   - **Estimación**: 5 horas

5. **DASH-05**: Componente RecentExpenses
   - Lista compacta de últimos gastos
   - Link a ver todos
   - **Estimación**: 3 horas

6. **DASH-06**: Componente BudgetSummary
   - Resumen de todos los presupuestos activos
   - Indicador visual de estado
   - **Estimación**: 4 horas

7. **DASH-07**: Componente AlertsPanel
   - Panel de notificaciones
   - Alertas de presupuesto
   - Recordatorios
   - **Estimación**: 4 horas

**Total Módulo 7**: 27 horas

---

### Módulo 8: Perfil de Usuario

**Objetivo**: Página de perfil con configuraciones básicas.

#### Tareas

1. **PROF-01**: Página de perfil
   - Mostrar email
   - Formulario de cambio de nombre (si Supabase lo soporta)
   - **Estimación**: 3 horas

2. **PROF-02**: Cambio de contraseña
   - Formulario
   - Validación
   - Actualización en Supabase
   - **Estimación**: 3 horas

**Total Módulo 8**: 6 horas

---

### Módulo 9: Optimizaciones y Pulido

**Objetivo**: Performance, UX, responsive, accesibilidad.

#### Tareas

1. **OPT-01**: Optimización de queries
   - Indexar correctamente
   - Revisar N+1
   - **Estimación**: 4 horas

2. **OPT-02**: Loading states en todas las páginas
   - Skeletons
   - Spinners
   - **Estimación**: 4 horas

3. **OPT-03**: Error handling consistente
   - Toasts de error
   - Mensajes user-friendly
   - **Estimación**: 4 horas

4. **OPT-04**: Responsive design completo
   - Revisar todas las páginas en mobile
   - Ajustar sidebar en mobile
   - **Estimación**: 6 horas

5. **OPT-05**: Accesibilidad (a11y)
   - Labels en inputs
   - Focus states
   - Aria attributes
   - **Estimación**: 4 horas

6. **OPT-06**: Testing e2e básico
   - Flujo de registro
   - Flujo de crear gasto
   - **Estimación**: 6 horas

**Total Módulo 9**: 28 horas

---

## 6. Historias de Usuario

### Historia 1: Registro y Autenticación
**Como** nuevo usuario  
**Quiero** registrarme con mi email y contraseña  
**Para** empezar a registrar mis gastos de forma privada

**Criterios de Aceptación**:
- [ ] El formulario valida email válido
- [ ] La contraseña debe tener mínimo 8 caracteres
- [ ] Muestra errores claros si falla el registro
- [ ] Envía email de confirmación
- [ ] Redirige al login después de confirmar email

---

### Historia 2: Crear Gasto con IA
**Como** usuario autenticado  
**Quiero** escribir mis gastos en lenguaje natural  
**Para** registrarlos rápidamente sin formularios complejos

**Criterios de Aceptación**:
- [ ] Puedo escribir "Compré pan 20, leche 25"
- [ ] La IA extrae ambos gastos por separado
- [ ] Cada gasto tiene concepto, monto y categoría asignada
- [ ] Puedo revisar los gastos extraídos antes de guardar
- [ ] Si la IA falla, puedo corregir manualmente

---

### Historia 3: Ver Lista de Gastos
**Como** usuario  
**Quiero** ver todos mis gastos en una lista  
**Para** revisar mi historial de gastos

**Criterios de Aceptación**:
- [ ] La lista muestra concepto, monto, categoría y fecha
- [ ] Puedo filtrar por categoría
- [ ] Puedo filtrar por rango de fechas
- [ ] Está paginada (20 por página)
- [ ] Solo veo mis propios gastos

---

### Historia 4: Editar y Eliminar Gastos
**Como** usuario  
**Quiero** editar o eliminar gastos  
**Para** corregir errores o eliminar duplicados

**Criterios de Aceptación**:
- [ ] Puedo hacer clic en un gasto para editarlo
- [ ] Puedo cambiar concepto, monto y categoría
- [ ] Puedo eliminar un gasto con confirmación
- [ ] Los cambios se reflejan inmediatamente en la lista

---

### Historia 5: Ver Gráfica Semanal
**Como** usuario  
**Quiero** ver una gráfica de mis gastos por semana  
**Para** entender mis patrones de gasto

**Criterios de Aceptación**:
- [ ] La gráfica muestra gastos por día de la semana actual
- [ ] Los gastos están coloreados por categoría
- [ ] Puedo navegar a semanas anteriores
- [ ] Muestra el total de la semana
- [ ] Es responsive en mobile

---

### Historia 6: Configurar Presupuesto
**Como** usuario  
**Quiero** configurar presupuestos semanales y mensuales  
**Para** controlar mis gastos y no excederme

**Criterios de Aceptación**:
- [ ] Puedo establecer un monto de presupuesto semanal
- [ ] Puedo establecer un monto de presupuesto mensual
- [ ] Veo una barra de progreso de cuánto llevo gastado
- [ ] El sistema calcula automáticamente el periodo actual

---

### Historia 7: Recibir Alertas de Presupuesto
**Como** usuario  
**Quiero** recibir alertas cuando me acerque al límite de mi presupuesto  
**Para** evitar gastar de más

**Criterios de Aceptación**:
- [ ] Recibo alerta al llegar al 80% del presupuesto
- [ ] Recibo alerta al llegar al 100% del presupuesto
- [ ] Las alertas se muestran en el dashboard
- [ ] Las alertas son visualmente destacadas (amarillo/rojo)

---

### Historia 8: Exportar Reporte Mensual
**Como** usuario  
**Quiero** exportar un reporte CSV de mis gastos del mes  
**Para** analizar mis finanzas en Excel o compartir con mi contador

**Criterios de Aceptación**:
- [ ] Puedo seleccionar el mes a exportar
- [ ] El CSV incluye todos los gastos del mes
- [ ] El CSV incluye totales por categoría
- [ ] El archivo se descarga correctamente
- [ ] El formato es compatible con Excel

---

## 7. Plan de Desarrollo por Sprints

### Sprint 0: Setup (1 semana)
**Objetivo**: Configuración inicial del proyecto

**Tareas**:
1. Crear proyecto Next.js con TypeScript
2. Instalar dependencias (Supabase, Gemini, Recharts, Zod, etc.)
3. Configurar Supabase (proyecto, auth, database)
4. Ejecutar scripts SQL (tablas, RLS, funciones)
5. Configurar variables de entorno
6. Configurar Tailwind CSS
7. Estructura de carpetas base
8. Configurar ESLint y Prettier

**Entregables**:
- [ ] Proyecto inicializado
- [ ] Supabase configurado
- [ ] Base de datos con tablas creadas
- [ ] README con instrucciones de setup

---

### Sprint 1: Autenticación (1 semana)
**Objetivo**: Sistema completo de autenticación

**Módulos**: Módulo 1

**Tareas**:
- AUTH-01 a AUTH-06

**Entregables**:
- [ ] Página de registro funcional
- [ ] Página de login funcional
- [ ] Recuperación de contraseña
- [ ] Middleware de protección de rutas
- [ ] Logout funcional

---

### Sprint 2: Gastos Core + IA (2 semanas)
**Objetivo**: Funcionalidad core de crear gastos con IA

**Módulos**: Módulo 2 (parcial), Módulo 3

**Tareas**:
- EXP-01 a EXP-03
- EXP-09
- CAT-01 a CAT-03

**Entregables**:
- [ ] Integración con Gemini API
- [ ] Formulario de crear gastos
- [ ] Procesamiento de múltiples gastos
- [ ] Categorización automática
- [ ] Corrección manual cuando falla IA

---

### Sprint 3: Lista y Edición (1.5 semanas)
**Objetivo**: CRUD completo de gastos

**Módulos**: Módulo 2 (completar)

**Tareas**:
- EXP-04 a EXP-08
- CAT-04, CAT-05

**Entregables**:
- [ ] Lista de gastos con filtros
- [ ] Edición de gastos
- [ ] Eliminación de gastos
- [ ] CategoryBadge visual
- [ ] Filtro por categoría

---

### Sprint 4: Visualización (1.5 semanas)
**Objetivo**: Gráficas y analytics

**Módulos**: Módulo 4

**Tareas**:
- VIZ-01 a VIZ-07

**Entregables**:
- [ ] Gráfica semanal interactiva
- [ ] Selector de semanas para historial
- [ ] Breakdown por categorías
- [ ] Dashboard con métricas clave

---

### Sprint 5: Presupuestos y Alertas (2 semanas)
**Objetivo**: Sistema de presupuestos y alertas

**Módulos**: Módulo 5, Módulo 8

**Tareas**:
- BUD-01 a BUD-08
- PROF-01, PROF-02

**Entregables**:
- [ ] Configuración de presupuestos (semanal, mensual, anual)
- [ ] Cálculo de progreso
- [ ] Alertas visuales al llegar a límites
- [ ] Página de perfil de usuario

---

### Sprint 6: Reportes y Navegación (1.5 semanas)
**Objetivo**: Exportación de reportes y navegación completa

**Módulos**: Módulo 6, Módulo 7

**Tareas**:
- REP-01 a REP-04
- DASH-01 a DASH-07

**Entregables**:
- [ ] Exportación de CSV mensual
- [ ] Sidebar de navegación
- [ ] Dashboard principal completo
- [ ] Header con logout

---

### Sprint 7: Optimización y Testing (1.5 semanas)
**Objetivo**: Pulir, optimizar, testing

**Módulos**: Módulo 9

**Tareas**:
- OPT-01 a OPT-06

**Entregables**:
- [ ] Performance optimizado
- [ ] Responsive completo
- [ ] Accesibilidad mejorada
- [ ] Tests e2e básicos
- [ ] Error handling consistente

---

### Sprint 8: Deploy y Documentación (1 semana)
**Objetivo**: Deploy a producción

**Tareas**:
1. Configurar Vercel
2. Configurar variables de entorno en Vercel
3. Deploy de prueba
4. Testing en producción
5. Documentación de usuario
6. Documentación técnica
7. README completo

**Entregables**:
- [ ] Aplicación en producción
- [ ] Dominio configurado
- [ ] Documentación completa
- [ ] Manual de usuario

---

## 8. Especificación de APIs

### 8.1 POST /api/gemini/parse

**Descripción**: Procesa texto con Gemini para extraer gastos

**Request**:
```typescript
{
  text: string // "Compré pan 20, leche 25 y huevos 40"
}
```

**Response**:
```typescript
{
  success: boolean
  data: {
    expenses: Array<{
      concept: string
      amount: number
      currency: string
      category_name: string
      confidence: number // 0-1
    }>
  }
  error?: string
}
```

**Códigos de Estado**:
- 200: Éxito
- 400: Validación fallida
- 401: No autenticado
- 500: Error del servidor

---

### 8.2 POST /api/expenses

**Descripción**: Crea uno o múltiples gastos

**Request**:
```typescript
{
  expenses: Array<{
    original_text: string
    concept: string
    amount: number
    currency: string
    category_id?: string
  }>
}
```

**Response**:
```typescript
{
  success: boolean
  data: {
    created: number
    expenses: Array<Expense>
  }
  error?: string
}
```

---

### 8.3 GET /api/expenses

**Descripción**: Obtiene lista de gastos con filtros

**Query Parameters**:
- `page`: number (default: 1)
- `limit`: number (default: 20)
- `category_id`: string (opcional)
- `start_date`: ISO date (opcional)
- `end_date`: ISO date (opcional)
- `sort`: "asc" | "desc" (default: "desc")

**Response**:
```typescript
{
  success: boolean
  data: {
    expenses: Array<ExpenseWithCategory>
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}
```

---

### 8.4 PUT /api/expenses/[id]

**Descripción**: Actualiza un gasto existente

**Request**:
```typescript
{
  concept?: string
  amount?: number
  category_id?: string
}
```

**Response**:
```typescript
{
  success: boolean
  data: Expense
  error?: string
}
```

---

### 8.5 DELETE /api/expenses/[id]

**Descripción**: Elimina un gasto

**Response**:
```typescript
{
  success: boolean
  message: string
}
```

---

### 8.6 GET /api/stats/weekly

**Descripción**: Estadísticas semanales

**Query Parameters**:
- `week_start`: ISO date (default: inicio de semana actual)

**Response**:
```typescript
{
  success: boolean
  data: {
    week_start: string
    week_end: string
    total: number
    by_day: Array<{
      date: string
      total: number
      by_category: Array<{
        category_name: string
        category_color: string
        amount: number
      }>
    }>
  }
}
```

---

### 8.7 POST /api/budgets

**Descripción**: Crea o actualiza presupuesto

**Request**:
```typescript
{
  period_type: "weekly" | "monthly" | "yearly"
  amount: number
}
```

**Response**:
```typescript
{
  success: boolean
  data: Budget
  message: string
}
```

---

### 8.8 GET /api/budgets

**Descripción**: Obtiene presupuestos activos con progreso

**Response**:
```typescript
{
  success: boolean
  data: {
    budgets: Array<{
      id: string
      period_type: string
      budget_amount: number
      spent_amount: number
      progress_percentage: number
      start_date: string
      end_date: string
    }>
  }
}
```

---

### 8.9 GET /api/reports/export

**Descripción**: Exporta reporte CSV

**Query Parameters**:
- `month`: number (1-12)
- `year`: number

**Response**: CSV file download

**Headers**:
```
Content-Type: text/csv
Content-Disposition: attachment; filename="gastos-2026-02.csv"
```

---

## 9. Componentes y UI

### 9.1 Sistema de Diseño

**Colores**:
```typescript
const colors = {
  primary: '#3B82F6', // Blue
  secondary: '#10B981', // Green
  danger: '#EF4444', // Red
  warning: '#F59E0B', // Amber
  success: '#10B981', // Green
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    500: '#6B7280',
    900: '#111827',
  }
}
```

**Tipografía**:
- Font: Inter
- Tamaños: text-sm, text-base, text-lg, text-xl, text-2xl

**Espaciado**:
- Usar múltiplos de 4: p-2, p-4, p-6, p-8

---

### 9.2 Componentes UI Base

```typescript
// Button.tsx
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger'
  size: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  children: React.ReactNode
  onClick?: () => void
}

// Input.tsx
interface InputProps {
  label: string
  type: 'text' | 'email' | 'password' | 'number'
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
}

// Card.tsx
interface CardProps {
  title?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

// Badge.tsx
interface BadgeProps {
  label: string
  color: string
  icon?: string
}
```

---

### 9.3 Wireframes Mobile

**Dashboard**:
```
┌─────────────────────────┐
│  [☰] Dashboard    [User]│
├─────────────────────────┤
│  💰 Total Mes           │
│     $5,280.00           │
├─────────────────────────┤
│  ⚠️ Alerta              │
│  Presupuesto semanal    │
│  al 85%                 │
├─────────────────────────┤
│  📊 Gastos Recientes    │
│  • Pan - $20.00         │
│  • Gasolina - $500.00   │
│  • Comida - $150.00     │
│  [Ver todos]            │
├─────────────────────────┤
│  [+ Nuevo Gasto]        │
└─────────────────────────┘
```

**Nuevo Gasto**:
```
┌─────────────────────────┐
│  ← Nuevo Gasto          │
├─────────────────────────┤
│                         │
│  Describe tus gastos:   │
│  ┌─────────────────────┐│
│  │ Compré pan 20,      ││
│  │ leche 25            ││
│  └─────────────────────┘│
│                         │
│  [Procesar con IA]      │
│                         │
│  ✓ Pan - $20.00         │
│    🍔 Alimentos         │
│                         │
│  ✓ Leche - $25.00       │
│    🍔 Alimentos         │
│                         │
│  [Guardar Gastos]       │
└─────────────────────────┘
```

---

## 10. Seguridad y Validación

### 10.1 Schemas de Validación (Zod)

```typescript
// /utils/validators.ts
import { z } from 'zod'

export const ExpenseInputSchema = z.object({
  text: z.string()
    .min(3, 'Texto muy corto')
    .max(500, 'Texto muy largo')
    .regex(
      /^[a-zA-Z0-9\sáéíóúñÑ.,¡!¿?$€-]+$/,
      'Caracteres no permitidos'
    )
})

export const CreateExpenseSchema = z.object({
  expenses: z.array(z.object({
    original_text: z.string().min(1),
    concept: z.string().min(1).max(255),
    amount: z.number().positive(),
    currency: z.string().length(3),
    category_id: z.string().uuid().optional(),
  })).min(1)
})

export const UpdateExpenseSchema = z.object({
  concept: z.string().min(1).max(255).optional(),
  amount: z.number().positive().optional(),
  category_id: z.string().uuid().optional(),
})

export const BudgetSchema = z.object({
  period_type: z.enum(['weekly', 'monthly', 'yearly']),
  amount: z.number().positive(),
})
```

### 10.2 Rate Limiting

```typescript
// /lib/rate-limit.ts
import { LRUCache } from 'lru-cache'

type RateLimitOptions = {
  interval: number // ms
  uniqueTokenPerInterval: number
}

export function rateLimit(options: RateLimitOptions) {
  const cache = new LRUCache({
    max: options.uniqueTokenPerInterval,
    ttl: options.interval,
  })

  return {
    check: (token: string, limit: number) => {
      const tokenCount = (cache.get(token) as number) || 0

      if (tokenCount >= limit) {
        return {
          success: false,
          remaining: 0,
          reset: Date.now() + options.interval,
        }
      }

      cache.set(token, tokenCount + 1)

      return {
        success: true,
        remaining: limit - tokenCount - 1,
        reset: Date.now() + options.interval,
      }
    },
  }
}

// Uso en API Routes
const limiter = rateLimit({
  interval: 60 * 1000, // 1 minuto
  uniqueTokenPerInterval: 500,
})

// En route handler
const result = limiter.check(session.user.id, 10) // 10 requests/min
if (!result.success) {
  return NextResponse.json(
    { error: 'Rate limit exceeded' },
    { status: 429 }
  )
}
```

### 10.3 Content Security Policy

```javascript
// next.config.js
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data:;
  font-src 'self';
  connect-src 'self' ${process.env.NEXT_PUBLIC_SUPABASE_URL} https://generativelanguage.googleapis.com;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
`

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader.replace(/\n/g, ''),
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },
}
```

---

## 11. Testing

### 11.1 Configuración de Jest

```javascript
// jest.config.js
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  collectCoverageFrom: [
    'app/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'lib/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
}

module.exports = createJestConfig(customJestConfig)
```

### 11.2 Tests Unitarios

```typescript
// /components/expenses/__tests__/ExpenseForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import ExpenseForm from '../ExpenseForm'

const server = setupServer(
  rest.post('/api/gemini/parse', (req, res, ctx) => {
    return res(ctx.json({
      success: true,
      data: {
        expenses: [
          { concept: 'Pan', amount: 20, currency: 'MXN', category_name: 'Alimentos', confidence: 0.95 }
        ]
      }
    }))
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('ExpenseForm', () => {
  it('should extract expenses from text input', async () => {
    render(<ExpenseForm />)
    
    const input = screen.getByLabelText(/describe tu gasto/i)
    const button = screen.getByRole('button', { name: /procesar/i })
    
    fireEvent.change(input, { target: { value: 'Compré pan por 20 pesos' } })
    fireEvent.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('Pan')).toBeInTheDocument()
      expect(screen.getByText('$20.00')).toBeInTheDocument()
    })
  })
})
```

### 11.3 Tests E2E (Playwright)

```typescript
// /e2e/expense-flow.spec.ts
import { test, expect } from '@playwright/test'

test('complete expense creation flow', async ({ page }) => {
  // Login
  await page.goto('/login')
  await page.fill('input[name="email"]', 'test@example.com')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button[type="submit"]')
  
  // Navigate to new expense
  await page.waitForURL('/dashboard')
  await page.click('text=Nuevo Gasto')
  
  // Fill expense
  await page.fill('textarea', 'Compré pan por 20 pesos')
  await page.click('text=Procesar')
  
  // Verify extraction
  await expect(page.locator('text=Pan')).toBeVisible()
  await expect(page.locator('text=$20.00')).toBeVisible()
  
  // Save
  await page.click('text=Guardar')
  
  // Verify in list
  await page.waitForURL('/dashboard/expenses')
  await expect(page.locator('text=Pan')).toBeVisible()
})
```

---

## 12. Despliegue

### 12.1 Checklist Pre-Deploy

**Base de Datos**:
- [ ] Tablas creadas en Supabase
- [ ] RLS habilitado y políticas configuradas
- [ ] Funciones y vistas creadas
- [ ] Datos de seed insertados (categorías)

**Variables de Entorno**:
- [ ] NEXT_PUBLIC_SUPABASE_URL configurada
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY configurada
- [ ] SUPABASE_SERVICE_ROLE_KEY configurada (solo servidor)
- [ ] GEMINI_API_KEY configurada
- [ ] ALLOWED_ORIGINS configurada

**Seguridad**:
- [ ] API keys NO en código fuente
- [ ] .env.local en .gitignore
- [ ] Headers de seguridad configurados
- [ ] Rate limiting implementado
- [ ] HTTPS forzado en producción

**Performance**:
- [ ] Imágenes optimizadas
- [ ] Componentes code-split
- [ ] Server Components usados donde sea posible
- [ ] Cache configurado correctamente

**Testing**:
- [ ] Tests unitarios pasando
- [ ] Tests e2e pasando
- [ ] Flows críticos probados manualmente

---

### 12.2 Deploy en Vercel

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Link project
vercel link

# 4. Set environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add GEMINI_API_KEY

# 5. Deploy
vercel --prod
```

---

### 12.3 Monitoreo Post-Deploy

**Métricas a monitorear**:
1. **Performance**:
   - Tiempo de carga de páginas (< 3s)
   - First Contentful Paint (< 1.8s)
   - Time to Interactive (< 3.8s)

2. **Errores**:
   - Rate de errores 5xx (< 0.1%)
   - Rate de errores 4xx (< 5%)
   - Errores de JavaScript en cliente

3. **Uso**:
   - Usuarios activos diarios
   - Gastos creados por día
   - Tasa de éxito de procesamiento con IA

4. **Costos**:
   - Llamadas a Gemini API
   - Uso de Supabase (storage, requests)
   - Ancho de banda de Vercel

**Herramientas**:
- Vercel Analytics (built-in)
- Supabase Dashboard
- Google AI Studio (monitoring de Gemini)

---

## 13. Documentación Adicional

### 13.1 Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo local
npm run dev

# Build para producción
npm run build

# Iniciar producción localmente
npm start

# Linting
npm run lint

# Tests
npm test
npm run test:watch
npm run test:coverage

# Tests E2E
npm run test:e2e

# Formato de código
npm run format
```

---

### 13.2 Variables de Entorno

```bash
# .env.local (copiar a .env.example para compartir estructura)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Gemini
GEMINI_API_KEY=your-gemini-api-key

# Opcionales
NEXT_PUBLIC_APP_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000
RATE_LIMIT_MAX=100
```

---

### 13.3 Contribución y Git Flow

**Branches**:
- `main`: Producción
- `develop`: Desarrollo
- `feature/[nombre]`: Features
- `fix/[nombre]`: Fixes

**Commit Convention**:
```
feat: add weekly chart component
fix: correct budget calculation
docs: update README
refactor: simplify expense form logic
test: add unit tests for stats service
```

---

## 14. Roadmap Futuro

### Versión 2.0 (3-6 meses)
- [ ] App móvil (React Native)
- [ ] Modo offline con sync
- [ ] Gastos recurrentes automáticos
- [ ] Integración con bancos (Plaid/Belvo)
- [ ] Análisis predictivo de gastos

### Versión 3.0 (6-12 meses)
- [ ] Gastos compartidos (grupos)
- [ ] OCR de tickets con cámara
- [ ] Notificaciones push
- [ ] Metas de ahorro
- [ ] Dashboard avanzado con más insights

---

## 15. Glosario

- **RLS**: Row Level Security, sistema de seguridad a nivel de fila en PostgreSQL
- **Gemini**: Modelo de IA de Google para procesamiento de lenguaje natural
- **Supabase**: Plataforma BaaS (Backend as a Service) con PostgreSQL
- **Next.js**: Framework de React para aplicaciones web
- **Server Components**: Componentes de React que se ejecutan solo en servidor
- **Client Components**: Componentes de React que se ejecutan en el navegador
- **API Routes**: Endpoints de API dentro de Next.js
- **Middleware**: Código que se ejecuta antes de procesar una request

---

**Fin del documento**

**Última actualización**: Febrero 2026  
**Versión**: 2.0  
**Autor**: John  
**Contacto**: Para dudas o sugerencias, revisar la documentación o crear un issue en el repositorio.
