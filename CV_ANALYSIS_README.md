# Sistema de Análisis de CVs con IA

Este es un sistema RAG (Retrieval-Augmented Generation) especializado para el análisis y evaluación de CVs de candidatos. Utiliza inteligencia artificial para extraer información estructurada de CVs y responder preguntas específicas sobre candidatos.

## 🚀 Características Principales

### Análisis Inteligente de CVs
- **Extracción automática de información**: Nombres, contactos, experiencia, habilidades, educación, etc.
- **Clasificación por niveles**: Junior, Mid-level, Senior basado en años de experiencia
- **Análisis de habilidades**: Identificación y categorización de skills técnicas
- **Comparación de candidatos**: Evaluación relativa entre diferentes perfiles

### Preguntas Especializadas
- "¿Quién es el mejor candidato para desarrollo web junior?"
- "Compara las habilidades técnicas de todos los candidatos"
- "¿Quién tiene más experiencia en Python?"
- "Recomienda el mejor candidato para un puesto senior"
- "¿Cuáles son las fortalezas de cada candidato?"

### Interfaz de Usuario Intuitiva
- **Vista de análisis**: Chat especializado para hacer preguntas sobre candidatos
- **Vista de perfiles**: Visualización detallada de cada candidato
- **Estadísticas en tiempo real**: Años totales de experiencia, habilidades top, certificaciones
- **Carga fácil de CVs**: Drag & drop para subir múltiples CVs

## 🏗️ Arquitectura del Sistema

### Backend (API)
- **`cv_rag_system.py`**: Sistema RAG especializado para CVs
- **`cv_app.py`**: API FastAPI con endpoints específicos para análisis de CVs
- **Extracción de perfiles**: Uso de LLM para extraer información estructurada
- **Base de datos vectorial**: Embeddings para búsqueda semántica

### Frontend (Next.js)
- **`CVAnalysis.tsx`**: Componente principal de análisis con chat especializado
- **`CandidateProfiles.tsx`**: Visualización detallada de perfiles de candidatos
- **`/cv-analysis`**: Página dedicada al análisis de CVs

### Endpoints de la API

#### Gestión de CVs
- `POST /api/upload-cv`: Cargar un CV (PDF)
- `POST /api/index-cvs`: Indexar todos los CVs cargados
- `GET /api/candidate-profiles`: Obtener perfiles de candidatos
- `GET /api/cv-rag-status`: Estado del sistema
- `POST /api/clear-cv-rag`: Limpiar todos los datos

#### Análisis
- `POST /api/query-cvs`: Hacer preguntas sobre los CVs indexados

## 📊 Estructura de Datos

### CandidateProfile
```typescript
interface CandidateProfile {
  name: string              // Nombre completo
  email: string             // Email de contacto
  phone: string             // Teléfono
  experience_years: number  // Años de experiencia
  skills: string[]          // Habilidades técnicas
  education: string[]       // Títulos educativos
  previous_companies: string[] // Empresas anteriores
  languages: string[]       // Idiomas
  certifications: string[]  // Certificaciones
}
```

## 🚀 Instalación y Uso

### 1. Configuración del Backend
```bash
cd api
pip install -r requirements.txt
```

### 2. Configuración del Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Configuración de la API Key
1. Obtén tu API key de OpenAI
2. Configúrala en la interfaz web
3. La key se guarda localmente para futuras sesiones

### 4. Uso del Sistema
1. **Cargar CVs**: Sube archivos PDF de CVs
2. **Indexar**: Procesa los CVs para extraer información
3. **Analizar**: Haz preguntas específicas sobre los candidatos
4. **Explorar perfiles**: Revisa la información detallada de cada candidato

## 🔧 Configuración Avanzada

### Personalización de Prompts
El sistema utiliza prompts especializados para:
- Extracción de información de CVs
- Análisis y comparación de candidatos
- Recomendaciones basadas en criterios específicos

### Ajuste de Parámetros
- **Chunk size**: 1500 caracteres (optimizado para CVs)
- **Chunk overlap**: 300 caracteres
- **Número de chunks**: 5 por defecto (configurable)

## 📈 Casos de Uso

### Recursos Humanos
- Evaluación inicial de candidatos
- Comparación de perfiles para posiciones específicas
- Identificación de candidatos con habilidades específicas
- Análisis de experiencia y fit cultural

### Reclutamiento Técnico
- Evaluación de skills técnicas
- Comparación de experiencia en tecnologías específicas
- Identificación de candidatos senior vs junior
- Análisis de certificaciones y educación

### Gestión de Talento
- Mapeo de habilidades en el equipo
- Identificación de gaps de skills
- Planificación de desarrollo profesional
- Análisis de diversidad y inclusión

## 🛠️ Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework web moderno y rápido
- **OpenAI API**: GPT-4 para análisis y extracción
- **aimakerspace**: Librería personalizada para RAG
- **Pinecone/Vector DB**: Base de datos vectorial

### Frontend
- **Next.js 14**: Framework React con App Router
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Estilos utilitarios
- **Lucide React**: Iconos modernos

## 🔒 Seguridad y Privacidad

- **API Key local**: Las claves se almacenan solo en el navegador
- **Procesamiento temporal**: Los CVs se procesan y eliminan automáticamente
- **Sin almacenamiento persistente**: No se guardan datos de candidatos
- **Conexión segura**: HTTPS para todas las comunicaciones

## 🚀 Despliegue

### Vercel (Recomendado)
1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Despliega automáticamente

### Docker
```bash
docker build -t cv-analysis .
docker run -p 8000:8000 cv-analysis
```

## 📝 Notas de Desarrollo

### Mejoras Futuras
- [ ] Soporte para múltiples formatos de CV (DOCX, TXT)
- [ ] Integración con ATS (Applicant Tracking Systems)
- [ ] Análisis de sentimientos en descripciones
- [ ] Comparación visual de candidatos
- [ ] Exportación de reportes
- [ ] Integración con LinkedIn API

### Limitaciones Actuales
- Solo soporta archivos PDF
- Requiere API key de OpenAI
- Procesamiento en tiempo real (no batch)
- Interfaz en español únicamente

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🆘 Soporte

Para soporte técnico o preguntas:
- Abre un issue en GitHub
- Contacta al equipo de desarrollo
- Revisa la documentación completa

---

**Desarrollado con ❤️ para revolucionar el análisis de CVs con IA**
