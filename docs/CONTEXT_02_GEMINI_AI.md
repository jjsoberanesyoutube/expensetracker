# 🤖 CONTEXTO: PROCESAMIENTO IA Y GEMINI

**Módulo:** Procesamiento de Texto Natural con IA  
**Sprint:** 2  
**Prioridad:** ALTA  
**Estado:** Pendiente

---

## 📋 Información General del Proyecto

**Proyecto:** Expense Tracker con IA  
**Stack:** Next.js 14 + Supabase + TypeScript + Gemini API  
**IA:** Google Gemini API (gemini-pro)  
**Versión Gemini:** 1.5 Pro

---

## 🎯 Requisitos Funcionales de Este Módulo

### RF-01: Crear Gastos mediante Texto Natural
- Usuario escribe en lenguaje natural: "Compré pan por $20"
- Sistema interpreta y extrae: nombre, monto, categoría
- Respuesta inmediata (< 3 segundos)
- Feedback visual durante procesamiento

### RF-02: Procesar Múltiples Gastos en un Solo Texto
- Usuario puede escribir varios gastos: "Compré 2 cafés por $45 y tacos por $80"
- Sistema extrae y separa cada gasto individual
- Retorna array de gastos detectados
- Usuario confirma o edita antes de guardar

### RF-06: Corrección Manual cuando IA Falla
- Si IA no puede procesar, mostrar formulario manual
- Usuario puede editar resultados de IA
- Opción de reintento con texto modificado
- Feedback claro sobre qué falló

### RF-07: Categorización Automática por IA
- IA asigna categoría basándose en descripción
- 10 categorías predefinidas
- Confianza del modelo > 70%
- Usuario puede sobrescribir categoría

### RF-08: Categorías Predefinidas
- Alimentos
- Transporte
- Compras
- Entretenimiento
- Salud
- Educación
- Servicios
- Hogar
- Ropa
- Otros

---

## 🏗️ Arquitectura de Procesamiento

### Flujo de Procesamiento con IA
```
┌──────────────┐
│   Usuario    │
│  Input texto │
└──────┬───────┘
       │
       │ "Compré 2 cafés por $45 y tacos por $80"
       ↓
┌────────────────────┐
│  ExpenseForm.tsx   │
│  (Client Component)│
└──────┬─────────────┘
       │
       │ POST /api/gemini/parse
       │ { text: "...", userId: "..." }
       ↓
┌────────────────────┐
│  Middleware        │
│  - Auth check      │
│  - Rate limit      │
│  - Validation      │
└──────┬─────────────┘
       │
       │ Validated request
       ↓
┌────────────────────┐
│  GeminiService     │
│  - buildPrompt()   │
│  - parseText()     │
└──────┬─────────────┘
       │
       │ Prompt engineering
       ↓
┌────────────────────┐
│  Gemini API        │
│  gemini-1.5-pro    │
└──────┬─────────────┘
       │
       │ Structured JSON response
       ↓
┌────────────────────┐
│  Response Parser   │
│  - Validate schema │
│  - Sanitize data   │
└──────┬─────────────┘
       │
       │ Array of expenses
       ↓
┌────────────────────┐
│  ExpenseForm.tsx   │
│  - Show preview    │
│  - Allow edit      │
└────────────────────┘
```

---

## 🧠 Prompt Engineering

### Sistema Prompt Principal
```typescript
const SYSTEM_PROMPT = `
Eres un asistente especializado en extraer gastos de texto en español.

Tu tarea es analizar el texto del usuario y extraer todos los gastos mencionados.

Para cada gasto, debes identificar:
1. description: Descripción clara del gasto
2. amount: Monto en número decimal (sin símbolo $)
3. category: Una de estas 10 categorías:
   - Alimentos (comida, restaurantes, super, despensa)
   - Transporte (uber, taxi, gasolina, autobús)
   - Compras (ropa, electrónicos, artículos generales)
   - Entretenimiento (cine, conciertos, streaming)
   - Salud (doctor, medicinas, farmacia)
   - Educación (cursos, libros, escuela)
   - Servicios (internet, teléfono, luz, agua)
   - Hogar (muebles, decoración, reparaciones)
   - Ropa (vestimenta, calzado, accesorios)
   - Otros (gastos no clasificados)

Reglas importantes:
- Si el texto menciona múltiples gastos, extrae cada uno por separado
- Si hay cantidades, identifica si es cantidad de items o monto total
- Si dice "2 cafés por $45", el monto total es $45, no $22.50 cada uno
- La categoría debe ser la más específica posible
- Si no estás seguro, usa "Otros"
- SIEMPRE responde con un JSON válido

Formato de respuesta (JSON):
{
  "expenses": [
    {
      "description": "string",
      "amount": number,
      "category": "string",
      "confidence": number (0-1)
    }
  ],
  "success": boolean,
  "error": string | null
}

Ejemplos:

Input: "Compré pan por 20 pesos"
Output: {
  "expenses": [{
    "description": "Pan",
    "amount": 20,
    "category": "Alimentos",
    "confidence": 0.95
  }],
  "success": true,
  "error": null
}

Input: "Gasté 45 en uber y 80 en tacos"
Output: {
  "expenses": [
    {
      "description": "Uber",
      "amount": 45,
      "category": "Transporte",
      "confidence": 0.98
    },
    {
      "description": "Tacos",
      "amount": 80,
      "category": "Alimentos",
      "confidence": 0.95
    }
  ],
  "success": true,
  "error": null
}
`;
```

### User Prompt Template
```typescript
function buildUserPrompt(text: string): string {
  return `
Analiza el siguiente texto y extrae todos los gastos:

"${text}"

Recuerda: Responde SOLO con el JSON estructurado, sin texto adicional.
`.trim();
}
```

---

## 📁 Estructura de Archivos

```
app/
└── api/
    └── gemini/
        └── parse/
            └── route.ts              # POST /api/gemini/parse

components/
└── expenses/
    ├── ExpenseForm.tsx               # Form con input de texto
    ├── ExpensePreview.tsx            # Preview de gastos extraídos
    └── CategorySelector.tsx          # Selector manual de categoría

lib/
├── services/
│   └── gemini.ts                     # GeminiService class
├── utils/
│   ├── textParser.ts                 # Utilidades de parsing
│   └── categoryMatcher.ts            # Matching de categorías
└── schemas/
    └── expense.ts                    # Schemas Zod para expenses
```

---

## 🔧 Implementación del Servicio

### GeminiService Class

```typescript
// /lib/services/gemini.ts

import { GoogleGenerativeAI } from '@google/generative-ai';

interface ParsedExpense {
  description: string;
  amount: number;
  category: string;
  confidence: number;
}

interface GeminiResponse {
  expenses: ParsedExpense[];
  success: boolean;
  error: string | null;
}

export class GeminiService {
  private client: GoogleGenerativeAI;
  private model: string = 'gemini-1.5-pro';
  
  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }
  
  async parseExpenses(text: string): Promise<GeminiResponse> {
    try {
      const model = this.client.getGenerativeModel({ 
        model: this.model 
      });
      
      const prompt = this.buildPrompt(text);
      
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,  // Baja temperatura para más consistencia
          maxOutputTokens: 1000,
          responseMimeType: 'application/json'
        }
      });
      
      const response = result.response;
      const textResponse = response.text();
      
      // Parse y valida JSON
      const parsed = this.validateResponse(textResponse);
      
      return parsed;
      
    } catch (error) {
      console.error('Gemini API error:', error);
      return {
        expenses: [],
        success: false,
        error: 'No se pudo procesar el texto. Intenta de nuevo.'
      };
    }
  }
  
  private buildPrompt(text: string): string {
    return `${SYSTEM_PROMPT}

Analiza el siguiente texto:
"${text}"

Responde SOLO con JSON válido.`;
  }
  
  private validateResponse(jsonString: string): GeminiResponse {
    try {
      const data = JSON.parse(jsonString);
      
      // Validar estructura con Zod
      const schema = z.object({
        expenses: z.array(z.object({
          description: z.string().min(1).max(100),
          amount: z.number().positive(),
          category: z.enum([
            'Alimentos', 'Transporte', 'Compras', 
            'Entretenimiento', 'Salud', 'Educación',
            'Servicios', 'Hogar', 'Ropa', 'Otros'
          ]),
          confidence: z.number().min(0).max(1)
        })),
        success: z.boolean(),
        error: z.string().nullable()
      });
      
      return schema.parse(data);
      
    } catch (error) {
      throw new Error('Invalid response format from Gemini');
    }
  }
}
```

---

## 🔧 Endpoint API

### POST /api/gemini/parse

**Ubicación:** `/app/api/gemini/parse/route.ts`

**Request:**
```typescript
{
  text: string;  // Texto a procesar
}
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response Success (200):**
```typescript
{
  expenses: [
    {
      description: "Café Starbucks";
      amount: 45;
      category: "Alimentos";
      confidence: 0.95;
    },
    {
      description: "Tacos al pastor";
      amount: 80;
      category: "Alimentos";
      confidence: 0.98;
    }
  ];
  success: true;
  error: null;
  processingTime: 1250; // ms
}
```

**Response Error (400):**
```typescript
{
  expenses: [];
  success: false;
  error: "No se pudo extraer ningún gasto del texto";
  suggestion: "Intenta ser más específico con montos y descripciones";
}
```

**Response Error (429):**
```typescript
{
  expenses: [];
  success: false;
  error: "Límite de requests excedido";
  retryAfter: 60; // segundos
}
```

---

## 🎨 Componente de UI

### ExpenseForm.tsx (Client Component)

```typescript
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import ExpensePreview from './ExpensePreview';

export default function ExpenseForm() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      setError('Por favor escribe un gasto');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/gemini/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setExpenses(data.expenses);
      } else {
        setError(data.error);
      }
      
    } catch (err) {
      setError('Error al procesar. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-2">
            Describe tus gastos
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ej: Compré 2 cafés por $45 y tacos por $80"
            rows={3}
            className="w-full border rounded-lg p-3"
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            💡 Puedes escribir múltiples gastos separados por "y"
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        
        <Button 
          type="submit" 
          disabled={loading || !text.trim()}
          className="w-full"
        >
          {loading ? (
            <>
              <Spinner className="mr-2" />
              Procesando...
            </>
          ) : (
            '🚀 Procesar con IA'
          )}
        </Button>
      </form>
      
      {expenses.length > 0 && (
        <ExpensePreview 
          expenses={expenses}
          onSave={handleSaveExpenses}
          onEdit={handleEditExpense}
        />
      )}
    </div>
  );
}
```

---

## ⚡ Rate Limiting para Gemini API

### Límites de Google Gemini (Free Tier)
- **RPM (Requests per minute):** 60
- **RPD (Requests per day):** 1,500
- **TPM (Tokens per minute):** 32,000

### Implementación de Rate Limiting

```typescript
// /lib/middleware/geminiRateLimiter.ts

import { RateLimiter } from '@/lib/utils/rateLimiter';

const geminiLimiter = new RateLimiter({
  requests: 20,        // 20 requests
  window: 60 * 1000,   // por minuto
  keyPrefix: 'gemini'
});

export async function checkGeminiRateLimit(userId: string): Promise<boolean> {
  const key = `${userId}`;
  return await geminiLimiter.check(key);
}
```

---

## 🧪 Testing

### Tests Unitarios

**gemini.test.ts**
```typescript
describe('GeminiService', () => {
  let service: GeminiService;
  
  beforeEach(() => {
    service = new GeminiService(process.env.GEMINI_API_KEY!);
  });
  
  it('debe extraer un gasto simple', async () => {
    const text = 'Compré pan por 20 pesos';
    const result = await service.parseExpenses(text);
    
    expect(result.success).toBe(true);
    expect(result.expenses).toHaveLength(1);
    expect(result.expenses[0]).toMatchObject({
      description: expect.stringContaining('pan'),
      amount: 20,
      category: 'Alimentos'
    });
  });
  
  it('debe extraer múltiples gastos', async () => {
    const text = 'Gasté 45 en uber y 80 en tacos';
    const result = await service.parseExpenses(text);
    
    expect(result.success).toBe(true);
    expect(result.expenses).toHaveLength(2);
    expect(result.expenses[0].category).toBe('Transporte');
    expect(result.expenses[1].category).toBe('Alimentos');
  });
  
  it('debe manejar texto inválido', async () => {
    const text = 'asdfghjkl';
    const result = await service.parseExpenses(text);
    
    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });
});
```

### Tests de Integración

**parse-api.test.ts**
```typescript
describe('POST /api/gemini/parse', () => {
  it('debe procesar texto válido', async () => {
    const response = await fetch('/api/gemini/parse', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testToken}`
      },
      body: JSON.stringify({
        text: 'Compré café por $45'
      })
    });
    
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.expenses).toHaveLength(1);
  });
  
  it('debe rechazar request sin auth', async () => {
    const response = await fetch('/api/gemini/parse', {
      method: 'POST',
      body: JSON.stringify({ text: 'test' })
    });
    
    expect(response.status).toBe(401);
  });
});
```

---

## 💡 Optimizaciones

### 1. Caching de Respuestas
```typescript
// Cache resultados para texto idéntico (últimos 5 min)
const cache = new Map<string, CachedResponse>();

function getCachedResult(text: string): GeminiResponse | null {
  const hash = hashString(text);
  const cached = cache.get(hash);
  
  if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
    return cached.response;
  }
  
  return null;
}
```

### 2. Timeout de Requests
```typescript
const GEMINI_TIMEOUT = 10000; // 10 segundos

async function parseWithTimeout(text: string): Promise<GeminiResponse> {
  return Promise.race([
    geminiService.parseExpenses(text),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), GEMINI_TIMEOUT)
    )
  ]);
}
```

### 3. Fallback Manual
```typescript
// Si Gemini falla, mostrar form manual
if (!response.success) {
  return <ManualExpenseForm initialText={text} />;
}
```

---

## 🐛 Manejo de Errores

### Errores Comunes

**1. Texto muy corto**
```typescript
if (text.length < 5) {
  return {
    success: false,
    error: 'El texto es muy corto. Describe tu gasto con más detalle.'
  };
}
```

**2. Sin montos detectados**
```typescript
if (!response.expenses.some(e => e.amount > 0)) {
  return {
    success: false,
    error: 'No se detectó ningún monto. Incluye el precio del gasto.'
  };
}
```

**3. API Key inválida**
```typescript
if (error.code === 'API_KEY_INVALID') {
  console.error('Gemini API key is invalid');
  return {
    success: false,
    error: 'Error de configuración. Contacta soporte.'
  };
}
```

---

## 📝 Checklist de Implementación

### Sprint 2: Procesamiento con IA
- [ ] Configurar Gemini API key
- [ ] Crear GeminiService class
- [ ] Implementar prompt engineering
- [ ] Crear endpoint /api/gemini/parse
- [ ] Implementar ExpenseForm component
- [ ] Implementar ExpensePreview component
- [ ] Agregar rate limiting para Gemini
- [ ] Implementar caching de respuestas
- [ ] Crear formulario manual de fallback
- [ ] Tests unitarios de GeminiService
- [ ] Tests de integración del endpoint
- [ ] Optimizar prompts basado en resultados
- [ ] Documentar casos edge

---

## 📊 Métricas de Éxito

### KPIs del Módulo
- **Tasa de éxito de parsing:** >90%
- **Tiempo de respuesta:** <3 segundos
- **Precisión de categorización:** >85%
- **Tasa de corrección manual:** <15%

---

## 📚 Referencias

- [Gemini API Documentation](https://ai.google.dev/docs)
- [Prompt Engineering Guide](https://www.promptingguide.ai/)
- [JSON Mode in Gemini](https://ai.google.dev/docs/function_calling)

---

**Última actualización:** 2026-02-09  
**Responsable:** John  
**Estado:** Listo para implementación Sprint 2
