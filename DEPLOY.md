# 🚀 Guía de Despliegue en Vercel

## Configuración del Proyecto

Este proyecto está configurado para desplegarse en Vercel con:
- **Frontend**: Next.js (React)
- **Backend**: FastAPI (Python)
- **Sistema RAG**: Procesamiento de PDFs con OpenAI

## 📋 Pasos para Desplegar

### 1. Preparar el Repositorio

```bash
# Asegúrate de estar en la rama correcta
git checkout feature/pdf-rag-system

# Hacer push de todos los cambios
git push origin feature/pdf-rag-system
```

### 2. Crear Proyecto en Vercel

#### Opción A: Vercel CLI (Recomendado)

```bash
# Instalar Vercel CLI
npm i -g vercel

# Iniciar sesión en Vercel
vercel login

# Desplegar desde el directorio del proyecto
cd /Users/lovato/Documents/proyects/AI/The-AI-Engineer-Challenge
vercel

# Seguir las instrucciones:
# - ¿Cuál es el nombre de tu proyecto? → ai-engineer-challenge-rag
# - ¿En qué directorio está tu código? → ./
# - ¿Quieres sobrescribir la configuración? → No
```

#### Opción B: GitHub + Vercel Dashboard

1. **Conectar con GitHub**:
   - Ir a [vercel.com](https://vercel.com)
   - Hacer clic en "New Project"
   - Conectar con GitHub
   - Seleccionar el repositorio

2. **Configurar el proyecto**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build` (para frontend)
   - **Output Directory**: `.next`

### 3. Configurar Variables de Entorno

En el dashboard de Vercel, ir a **Settings > Environment Variables**:

```bash
# Variables necesarias
OPENAI_API_KEY=tu_api_key_de_openai_aqui
```

### 4. Configurar Build Settings

En **Settings > Build & Development Settings**:

- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 5. Desplegar

```bash
# Si usas Vercel CLI
vercel --prod

# O hacer push a la rama main
git checkout main
git merge feature/pdf-rag-system
git push origin main
```

## 🔧 Configuración Específica

### Backend (FastAPI)
- **Archivo**: `api/app.py`
- **Runtime**: Python 3.12
- **Dependencias**: `requirements.txt`
- **Timeout**: 30 segundos (configurado en vercel.json)

### Frontend (Next.js)
- **Archivo**: `frontend/package.json`
- **Framework**: Next.js
- **Build**: Automático con Vercel

### Rutas Configuradas
- `/api/*` → Backend FastAPI
- `/*` → Frontend Next.js

## 🧪 Probar el Despliegue

1. **Verificar Backend**:
   ```bash
   curl https://tu-proyecto.vercel.app/api/health
   ```

2. **Verificar Frontend**:
   - Abrir `https://tu-proyecto.vercel.app`
   - Configurar API key de OpenAI
   - Probar carga de PDFs

## 🐛 Solución de Problemas

### Error: "Module not found"
- Verificar que `requirements.txt` esté en la raíz
- Verificar que `PYTHONPATH` esté configurado

### Error: "Timeout"
- Las funciones tienen timeout de 30 segundos
- Para PDFs grandes, considerar optimizaciones

### Error: "CORS"
- CORS está configurado para permitir todos los orígenes
- Verificar configuración en `api/app.py`

## 📊 Monitoreo

- **Logs**: Vercel Dashboard > Functions > Logs
- **Métricas**: Vercel Dashboard > Analytics
- **Errores**: Vercel Dashboard > Functions > Errors

## 🔄 Actualizaciones

Para actualizar el despliegue:

```bash
# Hacer cambios
git add .
git commit -m "Actualización"
git push origin main

# Vercel desplegará automáticamente
```

## 💡 Notas Importantes

1. **API Key**: Asegúrate de configurar `OPENAI_API_KEY` en Vercel
2. **Límites**: Vercel tiene límites de tiempo de ejecución
3. **Almacenamiento**: Los PDFs se almacenan temporalmente
4. **Escalabilidad**: Para producción, considerar base de datos persistente

---

**URL de Despliegue**: `https://tu-proyecto.vercel.app`
**Dashboard**: [vercel.com/dashboard](https://vercel.com/dashboard)
