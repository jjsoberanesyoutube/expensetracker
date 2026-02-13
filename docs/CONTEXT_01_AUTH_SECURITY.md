# 🔐 CONTEXTO: AUTENTICACIÓN Y SEGURIDAD

**Módulo:** Autenticación, Autorización y Seguridad  
**Sprint:** 1  
**Prioridad:** CRÍTICA  
**Estado:** Pendiente

---

## 📋 Información General del Proyecto

**Proyecto:** Expense Tracker con IA  
**Stack:** Next.js 14 + Supabase + TypeScript + Gemini API  
**Base de Datos:** PostgreSQL (Supabase)  
**Autenticación:** Supabase Auth

---

## 🎯 Requisitos Funcionales de Este Módulo

### RF-20: Registro con Email/Password
- Usuario puede crear cuenta con email y contraseña
- Validación de email válido
- Contraseña mínimo 8 caracteres
- Confirmación de email obligatoria
- Mensaje de éxito/error claro

### RF-21: Login con Email/Password
- Usuario puede autenticarse con credenciales
- Manejo de sesión persistente
- Redirección a dashboard después de login exitoso
- Mensaje de error en credenciales incorrectas

### RF-22: Logout
- Usuario puede cerrar sesión
- Limpieza de sesión en cliente y servidor
- Redirección a landing page

### RF-23: Recuperación de Contraseña
- Usuario puede solicitar reset de password
- Email de recuperación enviado
- Link de reset temporal (válido 1 hora)
- Formulario para nueva contraseña

### RF-25: Privacidad de Datos
- Usuario solo ve sus propios gastos
- RLS (Row Level Security) implementado
- Aislamiento total entre usuarios

---

## 🏗️ Arquitectura de Autenticación

### Flujo de Autenticación
```
┌─────────────┐
│   Usuario   │
└──────┬──────┘
       │
       │ 1. Credenciales
       ↓
┌─────────────────────┐
│  LoginForm.tsx      │
│  (Client Component) │
└──────┬──────────────┘
       │
       │ 2. POST /api/auth/login
       ↓
┌─────────────────────┐
│  Middleware         │
│  - Validación       │
│  - Rate Limiting    │
└──────┬──────────────┘
       │
       │ 3. signInWithPassword()
       ↓
┌─────────────────────┐
│  Supabase Auth      │
│  - Verificación     │
│  - JWT Token        │
└──────┬──────────────┘
       │
       │ 4. Session Token
       ↓
┌─────────────────────┐
│  Cookie Storage     │
│  - httpOnly         │
│  - secure           │
└──────┬──────────────┘
       │
       │ 5. Redirect to /dashboard
       ↓
┌─────────────────────┐
│  Dashboard          │
│  (Protected Route)  │
└─────────────────────┘
```

---

## 🔒 Políticas de Seguridad

### 1. Row Level Security (RLS)

**Tabla: profiles**
```sql
-- Política SELECT
CREATE POLICY "Users can view their own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

-- Política INSERT
CREATE POLICY "Users can create their own profile"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- Política UPDATE
CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);
```

**Tabla: expenses**
```sql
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

**Tabla: budgets**
```sql
-- Similar a expenses
CREATE POLICY "Users can manage their own budgets"
ON budgets FOR ALL
USING (auth.uid() = user_id);
```

### 2. Validación de Datos

**Schema de Registro (Zod)**
```typescript
const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Debe contener mayúscula')
    .regex(/[a-z]/, 'Debe contener minúscula')
    .regex(/[0-9]/, 'Debe contener número'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword']
});
```

**Schema de Login (Zod)**
```typescript
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida')
});
```

### 3. Rate Limiting

**Configuración de Límites**
```typescript
// /lib/middleware/rateLimiter.ts
const rateLimits = {
  auth: {
    login: { max: 5, window: '15m' },      // 5 intentos cada 15 min
    register: { max: 3, window: '1h' },    // 3 registros por hora
    resetPassword: { max: 3, window: '1h' } // 3 resets por hora
  }
};
```

### 4. Manejo de Sesiones

**Configuración de Cookies**
```typescript
const cookieOptions = {
  httpOnly: true,      // No accesible desde JS
  secure: true,        // Solo HTTPS en producción
  sameSite: 'lax',     // Protección CSRF
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 días
};
```

---

## 📁 Estructura de Archivos

```
app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx                 # Página de login
│   ├── register/
│   │   └── page.tsx                 # Página de registro
│   ├── forgot-password/
│   │   └── page.tsx                 # Recuperación de password
│   ├── reset-password/
│   │   └── page.tsx                 # Formulario de nueva password
│   └── layout.tsx                   # Layout para páginas de auth
│
├── api/
│   └── auth/
│       ├── login/
│       │   └── route.ts             # POST /api/auth/login
│       ├── register/
│       │   └── route.ts             # POST /api/auth/register
│       ├── logout/
│       │   └── route.ts             # POST /api/auth/logout
│       └── reset-password/
│           └── route.ts             # POST /api/auth/reset-password
│
├── middleware.ts                    # Protección de rutas

components/
└── auth/
    ├── LoginForm.tsx                # Formulario de login
    ├── RegisterForm.tsx             # Formulario de registro
    ├── ForgotPasswordForm.tsx       # Form recuperación
    └── AuthProvider.tsx             # Context de autenticación

lib/
├── supabase/
│   ├── client.ts                    # Cliente Supabase (browser)
│   ├── server.ts                    # Cliente Supabase (server)
│   └── middleware.ts                # Middleware Supabase
├── middleware/
│   ├── rateLimiter.ts               # Rate limiting
│   ├── authGuard.ts                 # Protección de rutas
│   └── validation.ts                # Validación centralizada
└── schemas/
    └── auth.ts                      # Schemas Zod para auth
```

---

## 🔧 Endpoints API

### POST /api/auth/register

**Request:**
```typescript
{
  email: string;
  password: string;
  confirmPassword: string;
}
```

**Response Success (201):**
```typescript
{
  success: true;
  message: "Usuario registrado. Revisa tu email para confirmar.";
  user: {
    id: string;
    email: string;
  }
}
```

**Response Error (400):**
```typescript
{
  success: false;
  error: "El email ya está registrado";
  code: "EMAIL_ALREADY_EXISTS"
}
```

---

### POST /api/auth/login

**Request:**
```typescript
{
  email: string;
  password: string;
}
```

**Response Success (200):**
```typescript
{
  success: true;
  message: "Login exitoso";
  user: {
    id: string;
    email: string;
  };
  session: {
    access_token: string;
    expires_at: number;
  }
}
```

**Response Error (401):**
```typescript
{
  success: false;
  error: "Credenciales incorrectas";
  code: "INVALID_CREDENTIALS"
}
```

---

### POST /api/auth/logout

**Request:**
```typescript
// No body required
```

**Response Success (200):**
```typescript
{
  success: true;
  message: "Logout exitoso"
}
```

---

### POST /api/auth/reset-password

**Request (Solicitud):**
```typescript
{
  email: string;
}
```

**Response Success (200):**
```typescript
{
  success: true;
  message: "Email de recuperación enviado"
}
```

---

## 🧪 Testing

### Tests Unitarios

**LoginForm.test.tsx**
```typescript
describe('LoginForm', () => {
  it('debe validar email inválido', () => {
    render(<LoginForm />);
    fireEvent.change(emailInput, { value: 'invalid' });
    expect(screen.getByText(/email inválido/i)).toBeInTheDocument();
  });

  it('debe validar password vacío', () => {
    render(<LoginForm />);
    fireEvent.submit(form);
    expect(screen.getByText(/contraseña requerida/i)).toBeInTheDocument();
  });

  it('debe llamar API en submit exitoso', async () => {
    render(<LoginForm />);
    fireEvent.change(emailInput, { value: 'test@example.com' });
    fireEvent.change(passwordInput, { value: 'Password123' });
    fireEvent.submit(form);
    
    await waitFor(() => {
      expect(mockLoginAPI).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'Password123'
      });
    });
  });
});
```

### Tests E2E

**auth-flow.spec.ts**
```typescript
test('complete registration and login flow', async ({ page }) => {
  // Register
  await page.goto('/register');
  await page.fill('input[name="email"]', 'newuser@example.com');
  await page.fill('input[name="password"]', 'Password123');
  await page.fill('input[name="confirmPassword"]', 'Password123');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('text=Revisa tu email')).toBeVisible();
  
  // Login
  await page.goto('/login');
  await page.fill('input[name="email"]', 'newuser@example.com');
  await page.fill('input[name="password"]', 'Password123');
  await page.click('button[type="submit"]');
  
  await page.waitForURL('/dashboard');
  await expect(page).toHaveURL('/dashboard');
});
```

---

## ⚠️ Consideraciones de Seguridad

### OWASP Top 10 - Mitigación

1. **Broken Access Control**
   - ✅ RLS implementado en todas las tablas
   - ✅ Middleware de autenticación en rutas protegidas
   - ✅ Validación de permisos en cada endpoint

2. **Cryptographic Failures**
   - ✅ Passwords hasheados por Supabase (bcrypt)
   - ✅ Tokens JWT firmados
   - ✅ HTTPS forzado en producción
   - ✅ Cookies httpOnly y secure

3. **Injection**
   - ✅ Prepared statements en Supabase
   - ✅ Validación con Zod antes de queries
   - ✅ Sanitización de inputs

4. **Security Misconfiguration**
   - ✅ Variables de entorno en .env (no en código)
   - ✅ CORS configurado correctamente
   - ✅ Headers de seguridad configurados

5. **Vulnerable Components**
   - ✅ Dependencias actualizadas regularmente
   - ✅ npm audit en CI/CD

### Headers de Seguridad

```typescript
// next.config.js
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  }
];
```

---

## 📝 Checklist de Implementación

### Sprint 1: Autenticación
- [ ] Configurar proyecto en Supabase
- [ ] Crear tablas profiles con RLS
- [ ] Implementar página de registro
- [ ] Implementar página de login
- [ ] Implementar recuperación de contraseña
- [ ] Crear endpoints API de auth
- [ ] Implementar middleware de autenticación
- [ ] Configurar cookies seguras
- [ ] Implementar rate limiting
- [ ] Configurar headers de seguridad
- [ ] Tests unitarios (LoginForm, RegisterForm)
- [ ] Tests E2E (flujo completo de auth)
- [ ] Documentar flujo de autenticación

---

## 🚨 Errores Comunes y Soluciones

### Error: "Invalid login credentials"
**Causa:** Email no confirmado o credenciales incorrectas  
**Solución:** Verificar que el usuario confirmó su email

### Error: "Too many requests"
**Causa:** Rate limit excedido  
**Solución:** Esperar ventana de tiempo o revisar configuración

### Error: "Session expired"
**Causa:** Token JWT expirado  
**Solución:** Redirigir a login y limpiar sesión

---

## 📚 Referencias

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

---

**Última actualización:** 2026-02-09  
**Responsable:** John  
**Estado:** Listo para implementación Sprint 1
