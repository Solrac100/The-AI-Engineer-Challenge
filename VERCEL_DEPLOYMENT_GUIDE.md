# 🚀 Guía Completa de Despliegue en Vercel

## 📋 Tabla de Contenidos
1. [Problema Identificado](#problema-identificado)
2. [Arquitectura del Proyecto](#arquitectura-del-proyecto)
3. [Solución Paso a Paso](#solución-paso-a-paso)
4. [Configuración Correcta](#configuración-correcta)
5. [Verificación y Testing](#verificación-y-testing)
6. [Troubleshooting](#troubleshooting)

---

## 🔍 Problema Identificado

Tu proyecto tiene una estructura **monorepo** con:
- **Frontend**: Next.js en `/frontend`
- **Backend**: FastAPI en `/api`
- **Módulo compartido**: `aimakerspace` en la raíz

### ❌ Errores Actuales

1. **Python 3.12 no tiene wheels pre-compilados** → Error de compilación Rust con `pydantic`
2. **Configuración de rutas incorrecta** → Vercel no encuentra los módulos
3. **PYTHONPATH mal configurado** → No puede importar `aimakerspace`
4. **Múltiples `vercel.json`** → Conflictos de configuración

---

## 🏗️ Arquitectura del Proyecto

```
The-AI-Engineer-Challenge/
├── frontend/              # Next.js App
│   ├── app/
│   ├── components/
│   └── package.json
├── api/                   # FastAPI Backend
│   ├── app.py            # Main API
│   ├── cv_app.py         # CV Analysis API
│   ├── rag_system.py     # PDF RAG System
│   ├── cv_rag_system.py  # CV RAG System
│   └── requirements.txt
├── aimakerspace/         # Shared Python Module
│   ├── text_utils.py
│   ├── vectordatabase.py
│   └── openai_utils/
├── runtime.txt           # Python version
├── requirements.txt      # Root dependencies
└── vercel.json          # Main Vercel config
```

---

## ✅ Solución Paso a Paso

### Paso 1: Verificar Archivos de Configuración

Tu proyecto ya tiene los cambios necesarios. Verifica que tengas:

#### ✅ `/runtime.txt` (Raíz del proyecto)
```
python-3.11.9
```

#### ✅ `/requirements.txt` (Raíz del proyecto)
```
fastapi==0.115.0
uvicorn==0.30.0
openai==1.50.0
pydantic==2.9.0
python-multipart==0.0.12
PyPDF2==3.0.1
numpy==1.26.4
reportlab==4.2.0
python-dotenv==1.0.0
```

#### ✅ `/vercel.json` (Raíz del proyecto)
```json
{
  "version": 2,
  "builds": [
    { "src": "frontend/package.json", "use": "@vercel/next" },
    { 
      "src": "api/app.py",
      "use": "@vercel/python",
      "config": {
        "maxLambdaSize": "50mb",
        "runtime": "python3.11"
      }
    }
  ],
  "routes": [
    { 
      "src": "/api/(.*)", 
      "dest": "api/app.py"
    },
    { 
      "src": "/(.*)", 
      "dest": "frontend/$1"
    }
  ],
  "env": {
    "PYTHONPATH": "/var/task:/var/task/aimakerspace"
  }
}
```

### Paso 2: Limpiar Archivos Conflictivos

Elimina o renombra archivos de configuración duplicados:

```bash
# Si existen estos archivos, elimínalos o renómbralos
mv api/vercel.json api/vercel.json.backup 2>/dev/null || true
mv frontend/vercel.json frontend/vercel.json.backup 2>/dev/null || true
```

### Paso 3: Hacer Commit de los Cambios

```bash
cd /Users/lovato/Documents/proyects/AI/The-AI-Engineer-Challenge

# Agregar todos los cambios
git add -A

# Commit con mensaje descriptivo
git commit -m "fix: Configurar Vercel para monorepo con Python 3.11

- Agregado runtime.txt para especificar Python 3.11.9
- Actualizado vercel.json con runtime explícito
- Bajadas versiones de dependencias para evitar compilación Rust
- Configurado PYTHONPATH para importar aimakerspace
- Ajustadas rutas para frontend y backend"

# Push a tu repositorio
git push origin challenge
```

### Paso 4: Desplegar en Vercel

#### Opción A: Desde la Terminal (Recomendado)

```bash
# Asegúrate de estar en la raíz del proyecto
cd /Users/lovato/Documents/proyects/AI/The-AI-Engineer-Challenge

# Desplegar en producción
vercel --prod

# Si es la primera vez, sigue las instrucciones:
# - Set up and deploy? → Yes
# - Which scope? → Tu cuenta personal o team
# - Link to existing project? → No (o Yes si ya lo creaste)
# - What's your project's name? → rh-chatbot (o el que prefieras)
# - In which directory is your code located? → ./
# - Want to override the settings? → No
```

#### Opción B: Desde GitHub (Automático)

1. **Push a main** (después de probar en challenge):
   ```bash
   git checkout main
   git merge challenge
   git push origin main
   ```

2. **Conectar con Vercel**:
   - Ir a [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "Add New Project"
   - Importar tu repositorio de GitHub
   - Vercel detectará automáticamente la configuración

3. **Configurar Variables de Entorno** (Importante):
   - En el dashboard de Vercel → Settings → Environment Variables
   - Agregar: `OPENAI_API_KEY` = `tu-api-key-aqui`

---

## ⚙️ Configuración Correcta

### ¿Por qué Python 3.11 y no 3.12?

| Aspecto | Python 3.12 | Python 3.11 |
|---------|-------------|-------------|
| **Wheels pre-compilados** | ❌ Limitados | ✅ Completos |
| **pydantic 2.9+** | ⚠️ Necesita compilar Rust | ✅ Wheels disponibles |
| **numpy** | ⚠️ Problemas ocasionales | ✅ Estable |
| **Vercel support** | ⚠️ Experimental | ✅ Maduro |

### Estructura de Rutas en Vercel

```
https://tu-app.vercel.app/
├── /                    → Next.js Frontend
├── /cv-analysis         → Next.js Page
└── /api/*               → FastAPI Backend
    ├── /api/health      → Health check
    ├── /api/chat        → Chat endpoint
    ├── /api/upload-pdf  → Upload PDFs
    └── /api/query-pdf   → Query PDFs
```

### PYTHONPATH Explicado

```javascript
"env": {
  "PYTHONPATH": "/var/task:/var/task/aimakerspace"
}
```

- `/var/task` → Raíz del proyecto en Vercel
- `/var/task/aimakerspace` → Módulo compartido
- Esto permite que `api/app.py` importe desde `aimakerspace/`

---

## 🧪 Verificación y Testing

### 1. Verificar Local (Antes de Deploy)

```bash
# Terminal 1 - Backend
cd api
python app.py
# Debería iniciar en http://localhost:8000

# Terminal 2 - Frontend
cd frontend
npm run dev
# Debería iniciar en http://localhost:3000

# Terminal 3 - Probar API
curl http://localhost:8000/api/health
# Debería devolver: {"status":"ok"}
```

### 2. Verificar en Vercel (Después de Deploy)

```bash
# Reemplaza <tu-url> con tu URL de Vercel
URL="https://rh-chatbot-fernando-lovatos-projects.vercel.app"

# Test 1: Health Check
curl $URL/api/health
# Esperado: {"status":"ok"}

# Test 2: Frontend
curl -I $URL
# Esperado: HTTP/2 200

# Test 3: Upload PDF (requiere API key)
curl -X POST $URL/api/upload-pdf \
  -F "file=@test_document.pdf" \
  -F "api_key=tu-api-key"
```

### 3. Monitoreo en Vercel Dashboard

1. **Logs en Tiempo Real**:
   - Dashboard → Tu Proyecto → Functions → Logs
   - Busca errores de importación o módulos faltantes

2. **Métricas de Performance**:
   - Dashboard → Analytics
   - Verifica tiempos de respuesta

3. **Build Logs**:
   - Dashboard → Deployments → Latest → Building
   - Verifica que Python 3.11 esté siendo usado

---

## 🔧 Troubleshooting

### Error: "Module 'aimakerspace' not found"

**Causa**: PYTHONPATH no configurado correctamente

**Solución**:
```json
// vercel.json
{
  "env": {
    "PYTHONPATH": "/var/task:/var/task/aimakerspace"
  }
}
```

---

### Error: "pip3.12 install... error: subprocess-exited-with-error"

**Causa**: Vercel usando Python 3.12 sin wheels pre-compilados

**Solución**: Ya aplicada ✅
- `runtime.txt` con `python-3.11.9`
- `vercel.json` con `"runtime": "python3.11"`

---

### Error: "Function invocation timeout"

**Causa**: Procesamiento de PDFs grandes toma más de 10s

**Solución**:
```json
// vercel.json
{
  "builds": [{
    "config": {
      "maxLambdaSize": "50mb",
      "maxDuration": 60  // Agregar esto (máx 60s en Free tier)
    }
  }]
}
```

---

### Error: "CORS policy blocked"

**Causa**: Frontend y backend en diferentes dominios

**Solución**: Ya configurado en `api/app.py` ✅
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

### Error: "Cannot find module 'PyPDF2'"

**Causa**: Dependencias no instaladas correctamente

**Solución**:
1. Verificar que `requirements.txt` esté en la raíz
2. Verificar que contenga `PyPDF2==3.0.1`
3. Hacer redeploy:
   ```bash
   vercel --prod --force
   ```

---

### Logs muestran: "ImportError: No module named 'aimakerspace'"

**Causa**: Estructura de carpetas no detectada correctamente

**Solución**:
1. Verificar estructura:
   ```bash
   ls -la aimakerspace/
   # Debe mostrar: __init__.py, text_utils.py, vectordatabase.py
   ```

2. Agregar `__init__.py` vacío si no existe:
   ```bash
   touch aimakerspace/__init__.py
   touch aimakerspace/openai_utils/__init__.py
   ```

3. Redeploy:
   ```bash
   git add aimakerspace/__init__.py
   git commit -m "fix: Agregar __init__.py faltantes"
   git push
   ```

---

## 📊 Checklist Pre-Despliegue

Antes de hacer `vercel --prod`, verifica:

- [ ] ✅ `runtime.txt` en la raíz con `python-3.11.9`
- [ ] ✅ `requirements.txt` en la raíz con versiones correctas
- [ ] ✅ `vercel.json` en la raíz con configuración completa
- [ ] ✅ No hay `vercel.json` conflictivos en `/api` o `/frontend`
- [ ] ✅ `aimakerspace/__init__.py` existe (puede estar vacío)
- [ ] ✅ Commit y push de todos los cambios
- [ ] ✅ Variables de entorno configuradas en Vercel Dashboard
- [ ] ✅ Tests locales pasando

---

## 🎯 Comandos Rápidos

```bash
# 1. Preparar repositorio
git add -A
git commit -m "fix: Configuración completa para Vercel"
git push origin challenge

# 2. Desplegar
vercel --prod

# 3. Ver logs en tiempo real
vercel logs --follow

# 4. Abrir en navegador
vercel open

# 5. Ver detalles del deployment
vercel inspect
```

---

## 🌐 URLs Importantes

Después del despliegue, tendrás:

- **Frontend**: `https://tu-proyecto.vercel.app`
- **API Health**: `https://tu-proyecto.vercel.app/api/health`
- **Dashboard**: `https://vercel.com/tu-usuario/tu-proyecto`
- **Logs**: `https://vercel.com/tu-usuario/tu-proyecto/logs`

---

## 💡 Mejores Prácticas

### 1. Variables de Entorno
```bash
# NUNCA hagas commit de API keys
# Usa Vercel Dashboard → Settings → Environment Variables

# Para desarrollo local:
cp .env.example .env
# Agrega tu OPENAI_API_KEY en .env
```

### 2. Testing Local
```bash
# Instala Vercel CLI
npm i -g vercel

# Simula entorno de Vercel localmente
vercel dev
# Esto inicia frontend en http://localhost:3000
# Y backend en http://localhost:3000/api/*
```

### 3. Monitoreo
```bash
# Ver logs en tiempo real
vercel logs --follow --prod

# Ver últimos 100 logs
vercel logs --prod -n 100

# Filtrar por función específica
vercel logs --prod --output=api/app.py
```

### 4. Rollback
```bash
# Si algo sale mal, hacer rollback al deployment anterior
vercel rollback <deployment-url>

# O desde el dashboard:
# Dashboard → Deployments → Three dots → Promote to Production
```

---

## 🎓 Entendiendo el Flujo de Vercel

### 1. Build Process

```
Commit & Push
    ↓
Vercel detecta cambios
    ↓
Install Dependencies (npm install, pip install)
    ↓
Build Frontend (npm run build)
    ↓
Build Backend (crear funciones serverless)
    ↓
Deploy to Edge Network
    ↓
✅ Live!
```

### 2. Request Flow

```
Usuario → https://tu-app.vercel.app/api/chat
    ↓
Vercel Edge Network (CDN)
    ↓
Routing (vercel.json)
    ↓
Serverless Function (api/app.py)
    ↓
Python Runtime (3.11)
    ↓
Import aimakerspace ← PYTHONPATH
    ↓
Execute FastAPI handler
    ↓
Return Response
```

---

## 📞 Soporte

Si después de seguir esta guía sigues teniendo problemas:

1. **Verifica logs**:
   ```bash
   vercel logs --prod --follow
   ```

2. **Revisa build logs** en Dashboard → Deployments → Building

3. **Intenta deploy fresh**:
   ```bash
   vercel --prod --force
   ```

4. **Contacta soporte de Vercel**: https://vercel.com/support

---

## ✨ Resumen Final

**Lo que se hizo**:
1. ✅ Cambiado Python 3.12 → 3.11.9
2. ✅ Bajadas versiones de pydantic y otras dependencias
3. ✅ Configurado `runtime.txt` y `vercel.json`
4. ✅ Ajustado PYTHONPATH para importar `aimakerspace`
5. ✅ Configurado rutas para monorepo (frontend + backend)

**Lo que debes hacer**:
1. Hacer commit y push de los cambios
2. Ejecutar `vercel --prod`
3. Configurar `OPENAI_API_KEY` en Vercel Dashboard
4. ¡Probar tu aplicación!

---

**¡Listo para el despegue! 🚀**

Si todo está bien configurado, tu próximo `vercel --prod` debería funcionar perfectamente.

