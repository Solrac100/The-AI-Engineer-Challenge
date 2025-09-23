# Instrucciones de Fusión - Sistema RAG con PDFs

## Resumen de Cambios

Esta rama `feature/pdf-rag-system` implementa un sistema completo de RAG (Retrieval-Augmented Generation) que permite a los usuarios cargar PDFs y hacer preguntas sobre su contenido.

### Funcionalidades Implementadas

1. **Carga de PDFs**: Interfaz web para cargar archivos PDF
2. **Indexación**: Procesamiento y división de PDFs en chunks con embeddings
3. **Chat RAG**: Sistema de chat que responde preguntas basándose únicamente en el contenido de los PDFs
4. **Interfaz Dual**: Pestañas separadas para chat general y chat con PDFs

### Archivos Modificados/Creados

#### Backend (`/api/`)
- `app.py` - Agregados endpoints para PDFs y RAG
- `rag_system.py` - **NUEVO**: Sistema RAG completo
- `requirements.txt` - Agregadas dependencias PyPDF2 y numpy

#### Frontend (`/frontend/`)
- `app/page.tsx` - Interfaz principal con pestañas
- `components/PDFUpload.tsx` - **NUEVO**: Componente de carga de PDFs
- `components/RAGChat.tsx` - **NUEVO**: Componente de chat con RAG

#### Archivos de Prueba
- `test_document.pdf` - PDF de prueba para testing

## Instrucciones de Fusión

### Opción 1: GitHub Pull Request (Recomendado)

1. **Crear Pull Request**:
   ```bash
   # Asegúrate de estar en la rama feature/pdf-rag-system
   git checkout feature/pdf-rag-system
   
   # Subir la rama al repositorio remoto
   git push origin feature/pdf-rag-system
   ```

2. **Ir a GitHub**:
   - Navegar al repositorio en GitHub
   - Hacer clic en "Compare & pull request"
   - Título: "Implementar sistema RAG con carga de PDFs"
   - Descripción: Incluir el resumen de cambios de este archivo
   - Crear el Pull Request

3. **Revisar y Fusionar**:
   - Revisar los cambios en GitHub
   - Hacer merge a la rama principal

### Opción 2: GitHub CLI

1. **Crear Pull Request con CLI**:
   ```bash
   # Asegúrate de estar en la rama feature/pdf-rag-system
   git checkout feature/pdf-rag-system
   
   # Subir la rama
   git push origin feature/pdf-rag-system
   
   # Crear Pull Request
   gh pr create --title "Implementar sistema RAG con carga de PDFs" --body "Implementación completa del sistema RAG que permite cargar PDFs y hacer preguntas sobre su contenido. Incluye backend con FastAPI, frontend con Next.js, y integración con la librería aimakerspace."
   ```

2. **Fusionar Pull Request**:
   ```bash
   # Ver el PR creado
   gh pr list
   
   # Fusionar el PR
   gh pr merge --merge
   ```

### Opción 3: Fusión Directa (Solo si no hay colaboradores)

```bash
# Cambiar a la rama principal
git checkout main

# Fusionar la rama feature
git merge feature/pdf-rag-system

# Subir cambios
git push origin main

# Eliminar rama feature (opcional)
git branch -d feature/pdf-rag-system
git push origin --delete feature/pdf-rag-system
```

## Instrucciones de Instalación y Uso

### Backend
```bash
cd api
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Uso
1. Abrir http://localhost:3000
2. Configurar API key de OpenAI
3. Ir a la pestaña "Chat con PDFs"
4. Cargar un PDF
5. Hacer clic en "Indexar PDFs"
6. Hacer preguntas sobre el contenido

## Notas Importantes

- **API Key**: Se requiere una API key válida de OpenAI
- **Dependencias**: Se agregaron PyPDF2 y numpy al backend
- **Almacenamiento**: Los PDFs se almacenan temporalmente en el sistema
- **Límites**: El sistema está optimizado para documentos de tamaño moderado

## Testing

Se incluye un archivo `test_document.pdf` para probar la funcionalidad. El sistema ha sido probado y funciona correctamente con:
- Carga de PDFs
- Indexación de contenido
- Búsqueda semántica
- Generación de respuestas contextuales

## Rollback (Si es necesario)

Si necesitas revertir los cambios:
```bash
git checkout main
git reset --hard HEAD~1  # Revertir el último commit
git push origin main --force
```

---

**Fecha de Creación**: $(date)
**Rama**: feature/pdf-rag-system
**Autor**: AI Assistant
