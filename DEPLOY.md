# 🚀 Guía de Despliegue a Producción (Vercel)

## ✅ Checklist Pre-Despliegue

### 1. Variables de Entorno Necesarias

| Variable | Descripción | Dónde obtenerla |
|----------|-------------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de tu proyecto Supabase | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Llave anónima de Supabase | Supabase Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | Llave de servicio de Supabase | Supabase Dashboard > Settings > API |
| `OPENAI_API_KEY` | API Key de OpenAI | https://platform.openai.com/api-keys |
| `NEXT_PUBLIC_APP_URL` | URL de producción | Se actualiza después del deploy |

### 2. Configuración de Supabase para Producción

#### a) Actualizar URLs de Autenticación
1. Ve a: https://app.supabase.com/project/_/auth/url-configuration
2. **Site URL**: `https://tu-app.vercel.app` (actualizar después del deploy)
3. **Redirect URLs**: Agrega:
   ```
   https://tu-app.vercel.app/auth/callback
   http://localhost:3000/auth/callback
   ```

#### b) Verificar Row Level Security (RLS)
Asegúrate de que RLS esté habilitado en todas las tablas:
- ✅ `expenses` - Políticas para SELECT, INSERT, UPDATE, DELETE
- ✅ `budgets` - Política para ALL operations
- ✅ `budget_logs` - Política para ALL operations
- ✅ `categories` - Política para SELECT (público)

---

## 📦 Pasos para Desplegar en Vercel

### Opción 1: Deploy desde GitHub (Recomendado)

#### 1. Preparar el Repositorio Git

```bash
# Si no tienes git inicializado
git init

# Agregar todos los archivos
git add .

# Crear commit
git commit -m "feat: ExpenseApp ready for production

- Dashboard con gastos y presupuestos
- Analytics con insights inteligentes
- Reportes exportables a CSV
- Meta de ahorro con seguimiento
- Autenticación completa con Supabase
- Procesamiento de gastos con OpenAI"

# Crear repositorio en GitHub y conectarlo
# (Primero crea el repo en github.com)
git remote add origin https://github.com/tu-usuario/expense-app.git
git branch -M main
git push -u origin main
```

#### 2. Importar en Vercel

1. Ve a https://vercel.com/new
2. Click en "Import Git Repository"
3. Selecciona tu repositorio de GitHub
4. Configura el proyecto:
   - **Project Name**: expense-app (o el nombre que prefieras)
   - **Framework Preset**: Next.js (detectado automáticamente)
   - **Root Directory**: `./`
   - **Build Command**: (dejar vacío, usa el default)
   - **Output Directory**: (dejar vacío, usa el default)

#### 3. Agregar Variables de Entorno

En la sección **Environment Variables**, click en "Add" para cada una:

```env
NEXT_PUBLIC_SUPABASE_URL=https://cjcztexnrumcddiukmes.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_completa_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_key_completa_aqui
OPENAI_API_KEY=tu_key_completa_aqui
NEXT_PUBLIC_APP_URL=https://expense-app.vercel.app
```

**⚠️ IMPORTANTE:**
- NO incluyas comillas en los valores
- `NEXT_PUBLIC_APP_URL` deberá actualizarse después con tu URL real

#### 4. Deploy

1. Click en **Deploy**
2. Espera 2-3 minutos a que termine
3. Vercel te mostrará la URL de tu app: `https://expense-app-xyz.vercel.app`

---

### Opción 2: Deploy desde Vercel CLI

```bash
# Instalar Vercel CLI globalmente
npm install -g vercel

# Autenticarse
vercel login

# Deploy en modo preview
vercel

# Deploy a producción
vercel --prod
```

---

## 🔧 Configuración Post-Despliegue (CRÍTICO)

### Paso 1: Actualizar NEXT_PUBLIC_APP_URL

Una vez que tengas tu URL real de Vercel:

1. Ve a tu proyecto en Vercel
2. Settings > Environment Variables
3. Edita `NEXT_PUBLIC_APP_URL`
4. Cambia a tu URL real: `https://expense-app-xyz.vercel.app`
5. **Redeploy**: Deployments > Latest > ⋯ > Redeploy

### Paso 2: Actualizar Supabase URLs

1. Ve a Supabase Dashboard
2. Authentication > URL Configuration
3. **Site URL**: `https://tu-url-real.vercel.app`
4. **Redirect URLs**: Agrega `https://tu-url-real.vercel.app/auth/callback`
5. Click "Save"

### Paso 3: Verificar Funcionamiento

Prueba estas funcionalidades en orden:

- [ ] Página de inicio carga correctamente
- [ ] Registro de usuario funciona
- [ ] Confirmación de email (si está habilitada)
- [ ] Inicio de sesión funciona
- [ ] Dashboard muestra información correcta
- [ ] Crear gasto con IA funciona
- [ ] Crear presupuesto funciona
- [ ] Analytics se cargan correctamente
- [ ] Descarga de reportes funciona
- [ ] Cerrar sesión funciona

---

## 🔒 Seguridad - Checklist Final

Antes de compartir tu app, verifica:

- ✅ `.env.local` está en `.gitignore`
- ✅ No hay API keys en el código fuente (usa `git grep` para verificar)
- ✅ RLS está habilitado en Supabase
- ✅ Las políticas de RLS verifican `auth.uid()` correctamente
- ✅ Todas las API routes verifican autenticación
- ✅ Las variables de entorno están en Vercel, no en el código

### Verificar que no haya leaks de API keys:

```bash
# Buscar posibles API keys hardcodeadas
git grep -i "sk-proj-"
git grep -i "eyJhbG"
git grep -i "https://.*supabase"
```

Si encuentras algo, **NO LO SUBAS A GIT**. Usa variables de entorno.

---

## 🐛 Troubleshooting Común

### Error: "NEXT_PUBLIC_SUPABASE_URL is not defined"
**Solución:**
- Verifica que todas las variables estén en Vercel > Settings > Environment Variables
- Asegúrate de que empiecen con `NEXT_PUBLIC_` las que necesitan estar en el cliente
- Redeploy después de agregar variables

### Error: "No autenticado" en todas las peticiones
**Solución:**
- Verifica `NEXT_PUBLIC_APP_URL` en Vercel
- Actualiza Site URL y Redirect URLs en Supabase
- Redeploy
- Limpia cookies del navegador

### Build falla en Vercel
**Solución:**
- Corre `npm run build` localmente para ver errores
- Revisa los logs completos en Vercel > Deployments > [Deploy] > Building
- Verifica que todas las dependencias estén en `package.json`

### Registro/Login no funciona
**Solución:**
- Ve a Supabase > Authentication > Providers
- Verifica que "Email" esté habilitado
- Revisa que las URLs de callback sean correctas
- Mira los logs en Supabase > Logs

### OpenAI API retorna errores
**Solución:**
- Verifica que `OPENAI_API_KEY` sea válida
- Checa tu balance en https://platform.openai.com/usage
- Revisa límites de rate en tu cuenta de OpenAI

---

## 📊 Monitoreo Post-Despliegue

### Vercel Analytics
- Proyecto > Analytics
- Monitorea: Web Vitals, Top Pages, Traffic

### Supabase Monitoring
- Dashboard > Database > Logs
- Auth > Users (monitorea registros)
- Database > Tables (revisa RLS)

### OpenAI Usage
- https://platform.openai.com/usage
- Establece límites mensuales si es necesario

---

## 🎯 Mejoras Recomendadas (Opcional)

### 1. Custom Domain
```
Vercel > Settings > Domains > Add Domain
Ej: expense-app.com
```

### 2. Email Templates Personalizados
```
Supabase > Authentication > Email Templates
Personaliza: Confirmación, Reset Password
```

### 3. Error Tracking
```bash
npm install @sentry/nextjs
# Configurar en next.config.js
```

### 4. Rate Limiting
Implementar en API routes para prevenir abuso:
```typescript
// middleware.ts o en cada route
const rateLimit = new Map();
```

### 5. Backups Automáticos
```
Supabase > Settings > Backup
Configura backup diario/semanal
```

---

## 💰 Costos Estimados

### Free Tier (Sin tarjeta de crédito)
- **Vercel**: 100GB bandwidth, funciones ilimitadas, proyectos ilimitados
- **Supabase**: 500MB database, 1GB file storage, 2GB bandwidth
- **OpenAI**: ~$0.20-$2/mes con uso moderado (GPT-3.5-turbo)

### Si creces
- Vercel Pro: $20/mes - 1TB bandwidth, Analytics avanzado
- Supabase Pro: $25/mes - 8GB database, 100GB storage
- OpenAI: Pay-as-you-go (~$0.002/1K tokens para GPT-3.5-turbo)

---

## 📝 Comandos Útiles

```bash
# Ver status del proyecto
vercel

# Ver logs en tiempo real
vercel logs [deployment-url] -f

# Listar deployments
vercel ls

# Rollback a deployment anterior
vercel rollback [deployment-url]

# Ver variables de entorno
vercel env ls

# Agregar variable de entorno
vercel env add NUEVA_VARIABLE

# Ejecutar build local
npm run build

# Preview local de build
npm run start
```

---

## ✅ Checklist Final Antes de Compartir

- [ ] App desplegada y funcionando
- [ ] Variables de entorno configuradas
- [ ] Supabase URLs actualizadas
- [ ] Registro y login funcionan
- [ ] Crear gastos funciona
- [ ] Dashboard muestra datos
- [ ] Analytics se cargan
- [ ] Reportes se descargan
- [ ] Probado en mobile y desktop
- [ ] No hay errores en la consola del navegador
- [ ] Domain personalizado (opcional)
- [ ] Monitoring configurado

---

## 🎉 ¡Listo para Producción!

Tu app estará disponible en:
**https://[tu-proyecto].vercel.app**

Comparte esta URL con usuarios para que empiecen a usar la aplicación.

### Próximos Pasos
1. Monitorea el uso y performance
2. Recolecta feedback de usuarios
3. Itera y mejora features
4. Considera implementar las mejoras opcionales

**¡Felicitaciones por tu deploy exitoso!** 🚀
