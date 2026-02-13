# 🗄️ CONTEXTO: BASE DE DATOS Y MODELOS

**Módulo:** Esquema de Base de Datos Completo  
**Sprint:** 1 (Setup inicial)  
**Prioridad:** CRÍTICA  
**Estado:** Pendiente

---

## 📋 Información General del Proyecto

**Proyecto:** Expense Tracker con IA  
**Base de Datos:** PostgreSQL 15.x (Supabase)  
**ORM/Query Builder:** Supabase Client  
**Migraciones:** SQL Scripts

---

## 🏗️ Esquema Completo de Base de Datos

### Diagrama de Relaciones
```
┌──────────────┐
│ auth.users   │ (Supabase Auth)
└──────┬───────┘
       │
       │ 1:1
       ↓
┌──────────────┐         ┌──────────────┐
│  profiles    │         │ categories   │
└──────┬───────┘         └──────┬───────┘
       │                        │
       │ 1:N                    │ 1:N
       ↓                        ↓
┌──────────────┐                │
│   expenses   │←───────────────┘
└──────┬───────┘
       │ N:1
       ↓
┌──────────────┐
│   budgets    │
└──────┬───────┘
       │ 1:N
       ↓
┌──────────────┐
│budget_alerts │
└──────────────┘
```

---

## 📊 Tablas del Sistema

### 1. profiles
**Descripción:** Información extendida del usuario

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  currency TEXT DEFAULT 'MXN',
  timezone TEXT DEFAULT 'America/Mexico_City',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- Trigger para crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

---

### 2. categories
**Descripción:** Categorías predefinidas para gastos

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Datos seed
INSERT INTO categories (name, icon, color, sort_order) VALUES
  ('Alimentos', '🍔', '#F59E0B', 1),
  ('Transporte', '🚗', '#3B82F6', 2),
  ('Compras', '🛒', '#10B981', 3),
  ('Entretenimiento', '🎬', '#8B5CF6', 4),
  ('Salud', '⚕️', '#EF4444', 5),
  ('Educación', '📚', '#06B6D4', 6),
  ('Servicios', '🔧', '#6366F1', 7),
  ('Hogar', '🏠', '#EC4899', 8),
  ('Ropa', '👕', '#F97316', 9),
  ('Otros', '📦', '#6B7280', 10);

-- RLS: Categorías visibles para todos
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are viewable by everyone"
ON categories FOR SELECT
USING (TRUE);
```

---

### 3. expenses
**Descripción:** Registro de gastos del usuario

```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL CHECK (char_length(description) >= 1 AND char_length(description) <= 200),
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0 AND amount <= 1000000),
  category TEXT NOT NULL REFERENCES categories(name),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_date ON expenses(date DESC);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_user_date ON expenses(user_id, date DESC);
CREATE INDEX idx_expenses_user_category ON expenses(user_id, category);

-- Trigger para updated_at
CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own expenses"
ON expenses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own expenses"
ON expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses"
ON expenses FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses"
ON expenses FOR DELETE
USING (auth.uid() = user_id);
```

---

### 4. budgets
**Descripción:** Presupuestos configurados por el usuario

```sql
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  period TEXT NOT NULL CHECK (period IN ('weekly', 'monthly', 'yearly')),
  category TEXT REFERENCES categories(name),  -- NULL = todas las categorías
  start_date DATE NOT NULL,
  end_date DATE,
  alert_threshold DECIMAL(3,2) DEFAULT 0.80 CHECK (alert_threshold > 0 AND alert_threshold <= 1),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id, period, category)
);

-- Índices
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_period ON budgets(period);
CREATE INDEX idx_budgets_active ON budgets(is_active);

-- Trigger para updated_at
CREATE TRIGGER update_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own budgets"
ON budgets FOR ALL
USING (auth.uid() = user_id);
```

---

### 5. budget_alerts
**Descripción:** Historial de alertas de presupuesto

```sql
CREATE TABLE budget_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('threshold', 'exceeded')),
  percentage_used DECIMAL(5,2) NOT NULL,
  current_amount DECIMAL(10,2) NOT NULL,
  budget_amount DECIMAL(10,2) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_budget_alerts_user_id ON budget_alerts(user_id);
CREATE INDEX idx_budget_alerts_budget_id ON budget_alerts(budget_id);
CREATE INDEX idx_budget_alerts_is_read ON budget_alerts(is_read);
CREATE INDEX idx_budget_alerts_created_at ON budget_alerts(created_at DESC);

-- RLS Policies
ALTER TABLE budget_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budget alerts"
ON budget_alerts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own budget alerts"
ON budget_alerts FOR UPDATE
USING (auth.uid() = user_id);
```

---

## 🔍 Vistas y Funciones Útiles

### Vista: expense_summary_by_category
```sql
CREATE OR REPLACE VIEW expense_summary_by_category AS
SELECT
  e.user_id,
  e.category,
  DATE_TRUNC('month', e.date) AS month,
  COUNT(*) AS expense_count,
  SUM(e.amount) AS total_amount,
  AVG(e.amount) AS avg_amount,
  MIN(e.amount) AS min_amount,
  MAX(e.amount) AS max_amount
FROM expenses e
GROUP BY e.user_id, e.category, DATE_TRUNC('month', e.date);
```

---

### Vista: daily_expense_totals
```sql
CREATE OR REPLACE VIEW daily_expense_totals AS
SELECT
  user_id,
  date,
  COUNT(*) AS expense_count,
  SUM(amount) AS total_amount
FROM expenses
GROUP BY user_id, date
ORDER BY date DESC;
```

---

### Función: get_budget_status
```sql
CREATE OR REPLACE FUNCTION get_budget_status(
  p_user_id UUID,
  p_budget_id UUID
)
RETURNS TABLE (
  budget_id UUID,
  budget_amount DECIMAL,
  spent_amount DECIMAL,
  remaining_amount DECIMAL,
  percentage_used DECIMAL,
  status TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    b.id AS budget_id,
    b.amount AS budget_amount,
    COALESCE(SUM(e.amount), 0) AS spent_amount,
    b.amount - COALESCE(SUM(e.amount), 0) AS remaining_amount,
    CASE 
      WHEN b.amount > 0 THEN (COALESCE(SUM(e.amount), 0) / b.amount * 100)
      ELSE 0
    END AS percentage_used,
    CASE
      WHEN COALESCE(SUM(e.amount), 0) >= b.amount THEN 'exceeded'
      WHEN COALESCE(SUM(e.amount), 0) >= (b.amount * b.alert_threshold) THEN 'warning'
      ELSE 'ok'
    END AS status
  FROM budgets b
  LEFT JOIN expenses e ON 
    e.user_id = b.user_id
    AND e.date >= b.start_date
    AND (b.end_date IS NULL OR e.date <= b.end_date)
    AND (b.category IS NULL OR e.category = b.category)
  WHERE b.id = p_budget_id
    AND b.user_id = p_user_id
    AND b.is_active = TRUE
  GROUP BY b.id, b.amount, b.alert_threshold;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

### Función: get_weekly_stats
```sql
CREATE OR REPLACE FUNCTION get_weekly_stats(
  p_user_id UUID,
  p_start_date DATE
)
RETURNS TABLE (
  day_of_week INT,
  day_name TEXT,
  date DATE,
  total_amount DECIMAL,
  expense_count INT,
  categories JSON
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    EXTRACT(DOW FROM d.date)::INT AS day_of_week,
    TO_CHAR(d.date, 'Day') AS day_name,
    d.date,
    COALESCE(SUM(e.amount), 0) AS total_amount,
    COUNT(e.id)::INT AS expense_count,
    COALESCE(
      JSON_AGG(
        JSON_BUILD_OBJECT(
          'category', e.category,
          'amount', e.amount
        )
      ) FILTER (WHERE e.id IS NOT NULL),
      '[]'::JSON
    ) AS categories
  FROM (
    SELECT generate_series(
      p_start_date,
      p_start_date + INTERVAL '6 days',
      '1 day'::INTERVAL
    )::DATE AS date
  ) d
  LEFT JOIN expenses e ON 
    e.date = d.date
    AND e.user_id = p_user_id
  GROUP BY d.date
  ORDER BY d.date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 🔒 Funciones de Seguridad

### Función: update_updated_at_column
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 📋 TypeScript Types

### Database Types
```typescript
// /lib/types/database.ts

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  currency: string;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  is_active: boolean;
  sort_order: number | null;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  notes: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  category: string | null;
  start_date: string;
  end_date: string | null;
  alert_threshold: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetAlert {
  id: string;
  budget_id: string;
  user_id: string;
  alert_type: 'threshold' | 'exceeded';
  percentage_used: number;
  current_amount: number;
  budget_amount: number;
  is_read: boolean;
  created_at: string;
}

export interface BudgetStatus {
  budget_id: string;
  budget_amount: number;
  spent_amount: number;
  remaining_amount: number;
  percentage_used: number;
  status: 'ok' | 'warning' | 'exceeded';
}

export interface WeeklyStats {
  day_of_week: number;
  day_name: string;
  date: string;
  total_amount: number;
  expense_count: number;
  categories: Array<{
    category: string;
    amount: number;
  }>;
}
```

---

## 📝 Scripts de Migración

### 001_initial_setup.sql
```sql
-- Habilitar extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Crear tablas en orden
-- (Ver definiciones completas arriba)

-- Insertar datos seed
-- (Ver INSERT statements arriba)
```

---

### 002_add_indexes.sql
```sql
-- Agregar índices adicionales para performance
-- (Ver CREATE INDEX statements arriba)
```

---

## 🧪 Testing

### Test Data Seeds
```sql
-- Usuario de prueba
INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-0000-0000-000000000001', 'test@example.com');

-- Gastos de prueba
INSERT INTO expenses (user_id, description, amount, category, date) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Café Starbucks', 45.00, 'Alimentos', '2026-02-09'),
  ('00000000-0000-0000-0000-000000000001', 'Uber a oficina', 80.00, 'Transporte', '2026-02-09'),
  ('00000000-0000-0000-0000-000000000001', 'Super Walmart', 350.00, 'Compras', '2026-02-08');

-- Presupuesto de prueba
INSERT INTO budgets (user_id, name, amount, period, start_date) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Presupuesto Mensual', 5000.00, 'monthly', '2026-02-01');
```

---

## 📝 Checklist de Setup de BD

### Sprint 1: Configuración Inicial
- [ ] Crear proyecto en Supabase
- [ ] Ejecutar script de migración inicial
- [ ] Configurar RLS en todas las tablas
- [ ] Insertar datos seed de categorías
- [ ] Crear vistas útiles
- [ ] Crear funciones de ayuda
- [ ] Configurar triggers
- [ ] Crear índices de performance
- [ ] Verificar políticas de seguridad
- [ ] Documentar esquema completo
- [ ] Crear tipos TypeScript
- [ ] Probar queries básicas

---

## 🚨 Consideraciones de Performance

### Optimizaciones Implementadas
1. **Índices:** En columnas frecuentemente consultadas
2. **Particionamiento:** Para tabla expenses si crece mucho (futuro)
3. **Vistas materializadas:** Para reportes complejos (futuro)
4. **Connection pooling:** Configurado en Supabase

### Monitoreo
- Revisar query performance en Supabase Dashboard
- Analizar slow queries
- Monitorear uso de índices

---

## 📚 Referencias

- [Supabase Database Documentation](https://supabase.com/docs/guides/database)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)
- [RLS Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

---

**Última actualización:** 2026-02-09  
**Responsable:** John  
**Estado:** Listo para implementación Sprint 1
