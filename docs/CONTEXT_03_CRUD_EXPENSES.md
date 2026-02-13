# 📝 CONTEXTO: CRUD DE GASTOS

**Módulo:** Gestión Completa de Gastos  
**Sprint:** 3  
**Prioridad:** ALTA  
**Estado:** Pendiente

---

## 📋 Información General del Proyecto

**Proyecto:** Expense Tracker con IA  
**Stack:** Next.js 14 + Supabase + TypeScript  
**Base de Datos:** PostgreSQL (Supabase)

---

## 🎯 Requisitos Funcionales de Este Módulo

### RF-03: Editar Gastos Existentes
- Usuario puede modificar descripción, monto, categoría y fecha
- Cambios se guardan inmediatamente
- Validación de datos antes de guardar
- Feedback visual de éxito/error

### RF-04: Eliminar Gastos
- Usuario puede eliminar gastos individuales
- Confirmación antes de eliminar
- Eliminación permanente (no soft delete)
- Mensaje de confirmación

### RF-05: Visualizar Lista de Gastos con Filtros
- Lista paginada de gastos del usuario
- Filtros por: fecha, categoría, rango de monto
- Ordenamiento por: fecha, monto, categoría
- Búsqueda por descripción
- Responsive mobile-first

### RF-11: Total de Gastos por Periodo
- Calcular total diario, semanal, mensual, anual
- Mostrar comparativas con periodos anteriores
- Porcentaje de cambio (+/-)
- Actualización en tiempo real

---

## 🗄️ Modelo de Datos

### Tabla: expenses

```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL CHECK (char_length(description) <= 200),
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  category TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_date ON expenses(date DESC);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_user_date ON expenses(user_id, date DESC);

-- Trigger para updated_at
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
```

### Row Level Security (RLS)

```sql
-- Habilitar RLS
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Política SELECT
CREATE POLICY "Users can view their own expenses"
ON expenses FOR SELECT
USING (auth.uid() = user_id);

-- Política INSERT
CREATE POLICY "Users can create their own expenses"
ON expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Política UPDATE
CREATE POLICY "Users can update their own expenses"
ON expenses FOR UPDATE
USING (auth.uid() = user_id);

-- Política DELETE
CREATE POLICY "Users can delete their own expenses"
ON expenses FOR DELETE
USING (auth.uid() = user_id);
```

---

## 📁 Estructura de Archivos

```
app/
├── (dashboard)/
│   └── expenses/
│       ├── page.tsx                  # Lista de gastos
│       ├── new/
│       │   └── page.tsx              # Crear nuevo gasto
│       └── [id]/
│           └── page.tsx              # Editar gasto
│
└── api/
    └── expenses/
        ├── route.ts                  # GET (list), POST (create)
        └── [id]/
            └── route.ts              # GET (one), PUT (update), DELETE

components/
└── expenses/
    ├── ExpenseList.tsx               # Lista con paginación
    ├── ExpenseItem.tsx               # Card individual
    ├── ExpenseFilters.tsx            # Filtros y búsqueda
    ├── ExpenseEditDialog.tsx         # Modal de edición
    ├── ExpenseDeleteDialog.tsx       # Confirmación de eliminación
    └── ExpenseStats.tsx              # Totales por periodo

lib/
├── services/
│   └── expenses.ts                   # ExpenseService class
└── schemas/
    └── expense.ts                    # Schemas Zod
```

---

## 🔧 Schemas de Validación (Zod)

### CreateExpenseSchema
```typescript
// /lib/schemas/expense.ts

import { z } from 'zod';

export const CreateExpenseSchema = z.object({
  description: z.string()
    .min(1, 'Descripción requerida')
    .max(200, 'Máximo 200 caracteres')
    .trim(),
  amount: z.number()
    .positive('El monto debe ser positivo')
    .max(1000000, 'Monto máximo: $1,000,000'),
  category: z.enum([
    'Alimentos',
    'Transporte',
    'Compras',
    'Entretenimiento',
    'Salud',
    'Educación',
    'Servicios',
    'Hogar',
    'Ropa',
    'Otros'
  ]),
  date: z.string()
    .refine(val => !isNaN(Date.parse(val)), 'Fecha inválida')
    .transform(val => new Date(val))
});

export const UpdateExpenseSchema = CreateExpenseSchema.partial();

export const ExpenseFiltersSchema = z.object({
  category: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['date', 'amount', 'category']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20)
});

export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof UpdateExpenseSchema>;
export type ExpenseFilters = z.infer<typeof ExpenseFiltersSchema>;
```

---

## 🔧 API Endpoints

### GET /api/expenses

**Descripción:** Obtener lista de gastos con filtros y paginación

**Query Parameters:**
```typescript
{
  category?: string;
  startDate?: string;     // ISO format
  endDate?: string;       // ISO format
  minAmount?: number;
  maxAmount?: number;
  search?: string;        // Búsqueda en description
  sortBy?: 'date' | 'amount' | 'category';
  sortOrder?: 'asc' | 'desc';
  page?: number;          // default: 1
  limit?: number;         // default: 20, max: 100
}
```

**Response Success (200):**
```typescript
{
  expenses: [
    {
      id: "uuid";
      description: "Café Starbucks";
      amount: 45.00;
      category: "Alimentos";
      date: "2026-02-09";
      created_at: "2026-02-09T10:30:00Z";
      updated_at: "2026-02-09T10:30:00Z";
    }
  ];
  pagination: {
    total: 150;
    page: 1;
    limit: 20;
    totalPages: 8;
    hasNext: true;
    hasPrev: false;
  };
  stats: {
    totalAmount: 3245.80;
    avgAmount: 21.64;
    count: 150;
  };
}
```

---

### POST /api/expenses

**Descripción:** Crear nuevo gasto

**Request Body:**
```typescript
{
  description: string;
  amount: number;
  category: string;
  date?: string;  // default: today
}
```

**Response Success (201):**
```typescript
{
  expense: {
    id: "uuid";
    description: "Café Starbucks";
    amount: 45.00;
    category: "Alimentos";
    date: "2026-02-09";
    created_at: "2026-02-09T10:30:00Z";
    updated_at: "2026-02-09T10:30:00Z";
  };
  message: "Gasto creado exitosamente";
}
```

**Response Error (400):**
```typescript
{
  error: "Validación fallida";
  details: [
    {
      field: "amount";
      message: "El monto debe ser positivo";
    }
  ];
}
```

---

### GET /api/expenses/[id]

**Descripción:** Obtener un gasto específico

**Response Success (200):**
```typescript
{
  expense: {
    id: "uuid";
    description: "Café Starbucks";
    amount: 45.00;
    category: "Alimentos";
    date: "2026-02-09";
    created_at: "2026-02-09T10:30:00Z";
    updated_at: "2026-02-09T10:30:00Z";
  };
}
```

**Response Error (404):**
```typescript
{
  error: "Gasto no encontrado";
}
```

---

### PUT /api/expenses/[id]

**Descripción:** Actualizar gasto existente

**Request Body:**
```typescript
{
  description?: string;
  amount?: number;
  category?: string;
  date?: string;
}
```

**Response Success (200):**
```typescript
{
  expense: {
    id: "uuid";
    description: "Café Starbucks Grande";
    amount: 55.00;
    category: "Alimentos";
    date: "2026-02-09";
    updated_at: "2026-02-09T11:45:00Z";
  };
  message: "Gasto actualizado exitosamente";
}
```

---

### DELETE /api/expenses/[id]

**Descripción:** Eliminar gasto

**Response Success (200):**
```typescript
{
  message: "Gasto eliminado exitosamente";
  deletedId: "uuid";
}
```

---

## 💻 Servicio de Gastos

### ExpenseService Class

```typescript
// /lib/services/expenses.ts

import { createClient } from '@/lib/supabase/server';
import type { CreateExpenseInput, UpdateExpenseInput, ExpenseFilters } from '@/lib/schemas/expense';

export class ExpenseService {
  private supabase;
  
  constructor(userId: string) {
    this.supabase = createClient();
    this.userId = userId;
  }
  
  async list(filters: ExpenseFilters) {
    let query = this.supabase
      .from('expenses')
      .select('*', { count: 'exact' })
      .eq('user_id', this.userId);
    
    // Aplicar filtros
    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    
    if (filters.startDate) {
      query = query.gte('date', filters.startDate);
    }
    
    if (filters.endDate) {
      query = query.lte('date', filters.endDate);
    }
    
    if (filters.minAmount) {
      query = query.gte('amount', filters.minAmount);
    }
    
    if (filters.maxAmount) {
      query = query.lte('amount', filters.maxAmount);
    }
    
    if (filters.search) {
      query = query.ilike('description', `%${filters.search}%`);
    }
    
    // Ordenamiento
    const sortBy = filters.sortBy || 'date';
    const sortOrder = filters.sortOrder || 'desc';
    query = query.order(sortBy, { ascending: sortOrder === 'asc' });
    
    // Paginación
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;
    
    query = query.range(offset, offset + limit - 1);
    
    const { data, error, count } = await query;
    
    if (error) throw error;
    
    // Calcular stats
    const stats = await this.calculateStats(filters);
    
    return {
      expenses: data,
      pagination: {
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit),
        hasNext: offset + limit < (count || 0),
        hasPrev: page > 1
      },
      stats
    };
  }
  
  async create(data: CreateExpenseInput) {
    const { data: expense, error } = await this.supabase
      .from('expenses')
      .insert({
        user_id: this.userId,
        ...data
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return expense;
  }
  
  async getById(id: string) {
    const { data, error } = await this.supabase
      .from('expenses')
      .select('*')
      .eq('id', id)
      .eq('user_id', this.userId)
      .single();
    
    if (error) throw error;
    
    return data;
  }
  
  async update(id: string, data: UpdateExpenseInput) {
    const { data: expense, error } = await this.supabase
      .from('expenses')
      .update(data)
      .eq('id', id)
      .eq('user_id', this.userId)
      .select()
      .single();
    
    if (error) throw error;
    
    return expense;
  }
  
  async delete(id: string) {
    const { error } = await this.supabase
      .from('expenses')
      .delete()
      .eq('id', id)
      .eq('user_id', this.userId);
    
    if (error) throw error;
    
    return { success: true };
  }
  
  private async calculateStats(filters: ExpenseFilters) {
    let query = this.supabase
      .from('expenses')
      .select('amount')
      .eq('user_id', this.userId);
    
    // Aplicar mismos filtros
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.startDate) query = query.gte('date', filters.startDate);
    if (filters.endDate) query = query.lte('date', filters.endDate);
    if (filters.minAmount) query = query.gte('amount', filters.minAmount);
    if (filters.maxAmount) query = query.lte('amount', filters.maxAmount);
    if (filters.search) query = query.ilike('description', `%${filters.search}%`);
    
    const { data, error } = await query;
    
    if (error || !data) return { totalAmount: 0, avgAmount: 0, count: 0 };
    
    const totalAmount = data.reduce((sum, e) => sum + e.amount, 0);
    const avgAmount = data.length > 0 ? totalAmount / data.length : 0;
    
    return {
      totalAmount: Math.round(totalAmount * 100) / 100,
      avgAmount: Math.round(avgAmount * 100) / 100,
      count: data.length
    };
  }
}
```

---

## 🎨 Componentes de UI

### ExpenseList.tsx

```typescript
'use client';

import { useState, useEffect } from 'react';
import ExpenseItem from './ExpenseItem';
import ExpenseFilters from './ExpenseFilters';
import ExpenseStats from './ExpenseStats';
import { Pagination } from '@/components/ui/Pagination';
import type { Expense, ExpenseFilters as Filters } from '@/lib/types';

export default function ExpenseList() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchExpenses();
  }, [filters]);
  
  const fetchExpenses = async () => {
    setLoading(true);
    
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    
    const response = await fetch(`/api/expenses?${params}`);
    const data = await response.json();
    
    setExpenses(data.expenses);
    setPagination(data.pagination);
    setStats(data.stats);
    setLoading(false);
  };
  
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('¿Eliminar este gasto?');
    if (!confirmed) return;
    
    await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    fetchExpenses();
  };
  
  return (
    <div className="space-y-6">
      <ExpenseStats stats={stats} />
      
      <ExpenseFilters 
        filters={filters}
        onChange={setFilters}
      />
      
      {loading ? (
        <div>Cargando...</div>
      ) : (
        <>
          <div className="space-y-3">
            {expenses.map(expense => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onDelete={handleDelete}
              />
            ))}
          </div>
          
          {pagination && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(page) => setFilters({ ...filters, page })}
            />
          )}
        </>
      )}
    </div>
  );
}
```

---

## 🧪 Testing

### Tests Unitarios

**expense-service.test.ts**
```typescript
describe('ExpenseService', () => {
  let service: ExpenseService;
  
  beforeEach(() => {
    service = new ExpenseService(testUserId);
  });
  
  it('debe crear un gasto', async () => {
    const data = {
      description: 'Test expense',
      amount: 100,
      category: 'Alimentos',
      date: new Date().toISOString()
    };
    
    const expense = await service.create(data);
    
    expect(expense).toHaveProperty('id');
    expect(expense.description).toBe('Test expense');
    expect(expense.amount).toBe(100);
  });
  
  it('debe listar gastos con filtros', async () => {
    const filters = {
      category: 'Alimentos',
      startDate: '2026-02-01',
      endDate: '2026-02-28'
    };
    
    const result = await service.list(filters);
    
    expect(result.expenses).toBeInstanceOf(Array);
    expect(result.pagination).toHaveProperty('total');
    expect(result.stats).toHaveProperty('totalAmount');
  });
  
  it('debe actualizar un gasto', async () => {
    const created = await service.create({
      description: 'Original',
      amount: 100,
      category: 'Alimentos'
    });
    
    const updated = await service.update(created.id, {
      description: 'Updated',
      amount: 150
    });
    
    expect(updated.description).toBe('Updated');
    expect(updated.amount).toBe(150);
  });
  
  it('debe eliminar un gasto', async () => {
    const created = await service.create({
      description: 'To delete',
      amount: 100,
      category: 'Alimentos'
    });
    
    await service.delete(created.id);
    
    await expect(service.getById(created.id)).rejects.toThrow();
  });
});
```

---

## 📝 Checklist de Implementación

### Sprint 3: CRUD de Gastos
- [ ] Crear tabla expenses en Supabase
- [ ] Configurar RLS policies
- [ ] Crear índices para performance
- [ ] Implementar ExpenseService class
- [ ] Crear endpoints API (GET, POST, PUT, DELETE)
- [ ] Implementar ExpenseList component
- [ ] Implementar ExpenseItem component
- [ ] Implementar ExpenseFilters component
- [ ] Implementar paginación
- [ ] Implementar búsqueda
- [ ] Implementar cálculo de estadísticas
- [ ] Tests unitarios de ExpenseService
- [ ] Tests de integración de API
- [ ] Tests E2E de flujo CRUD completo

---

## 📚 Referencias

- [Supabase PostgreSQL Functions](https://supabase.com/docs/guides/database/functions)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [Zod Validation](https://zod.dev/)

---

**Última actualización:** 2026-02-09  
**Responsable:** John  
**Estado:** Listo para implementación Sprint 3
