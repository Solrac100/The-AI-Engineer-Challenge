# Import required FastAPI components for building the API
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
# Import Pydantic for data validation and settings management
from pydantic import BaseModel
# Import OpenAI client for interacting with OpenAI's API
from openai import OpenAI
import os
from typing import Optional, Dict, Any
import asyncio

# Import our RAG system
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from rag_system import PDFRAGSystem
from cv_rag_system import CVRAGSystem

# Initialize FastAPI application with a title
app = FastAPI(title="PDF RAG Chat API")

# Global RAG system instances
rag_system: Optional[PDFRAGSystem] = None
cv_rag_system: Optional[CVRAGSystem] = None

# Configure CORS (Cross-Origin Resource Sharing) middleware
# This allows the API to be accessed from different domains/origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from any origin
    allow_credentials=True,  # Allows cookies to be included in requests
    allow_methods=["*"],  # Allows all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],  # Allows all headers in requests
)

# Define the data model for chat requests using Pydantic
# This ensures incoming request data is properly validated
class ChatRequest(BaseModel):
    developer_message: str  # Message from the developer/system
    user_message: str      # Message from the user
    model: Optional[str] = "gpt-4.1-mini"  # Optional model selection with default
    api_key: str          # OpenAI API key for authentication

class PDFQueryRequest(BaseModel):
    question: str
    api_key: str
    k: Optional[int] = 5  # Number of relevant chunks to retrieve

class RAGStatusResponse(BaseModel):
    pdfs_uploaded: int
    is_indexed: bool
    uploaded_files: list

# Define the main chat endpoint that handles POST requests
@app.post("/api/chat")
async def chat(request: ChatRequest):
    try:
        # Initialize OpenAI client with the provided API key
        client = OpenAI(api_key=request.api_key)
        
        # Create an async generator function for streaming responses
        async def generate():
            # Create a streaming chat completion request
            stream = client.chat.completions.create(
                model=request.model,
                messages=[
                    {"role": "developer", "content": request.developer_message},
                    {"role": "user", "content": request.user_message}
                ],
                stream=True  # Enable streaming response
            )
            
            # Yield each chunk of the response as it becomes available
            for chunk in stream:
                if chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content

        # Return a streaming response to the client
        return StreamingResponse(generate(), media_type="text/plain")
    
    except Exception as e:
        # Handle any errors that occur during processing
        raise HTTPException(status_code=500, detail=str(e))

# PDF Upload endpoint
@app.post("/api/upload-pdf")
async def upload_pdf(file: UploadFile = File(...), api_key: str = Form(...)):
    """
    Endpoint para cargar un archivo PDF.
    """
    try:
        # Verificar que el archivo es un PDF
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Solo se permiten archivos PDF")
        
        # Leer contenido del archivo
        content = await file.read()
        
        # Inicializar RAG system si no existe
        global rag_system
        if rag_system is None:
            rag_system = PDFRAGSystem(api_key)
        
        # Cargar PDF
        result = await rag_system.upload_pdf(content, file.filename)
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# PDF Indexing endpoint
@app.post("/api/index-pdfs")
async def index_pdfs(api_key: str = Form(...)):
    """
    Endpoint para indexar todos los PDFs cargados.
    """
    try:
        global rag_system
        if rag_system is None:
            raise HTTPException(status_code=400, detail="No hay PDFs cargados para indexar")
        
        result = await rag_system.index_pdfs()
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# PDF Query endpoint
@app.post("/api/query-pdf")
async def query_pdf(request: PDFQueryRequest):
    """
    Endpoint para hacer preguntas sobre los PDFs indexados.
    """
    try:
        global rag_system
        if rag_system is None:
            raise HTTPException(status_code=400, detail="No hay PDFs cargados")
        
        # Actualizar API key si es necesario
        if rag_system.api_key != request.api_key:
            rag_system = PDFRAGSystem(request.api_key)
        
        result = await rag_system.query_pdf(request.question, request.k)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# RAG Status endpoint
@app.get("/api/rag-status")
async def get_rag_status():
    """
    Endpoint para obtener el estado del sistema RAG.
    """
    global rag_system
    if rag_system is None:
        return {
            "pdfs_uploaded": 0,
            "is_indexed": False,
            "uploaded_files": []
        }
    
    return rag_system.get_status()

# Clear RAG data endpoint
@app.post("/api/clear-rag")
async def clear_rag_data():
    """
    Endpoint para limpiar todos los datos del sistema RAG.
    """
    global rag_system
    if rag_system is None:
        return {"status": "success", "message": "No hay datos para limpiar"}
    
    result = rag_system.clear_data()
    rag_system = None
    return result

# CV Upload endpoint
@app.post("/api/upload-cv")
async def upload_cv(file: UploadFile = File(...), api_key: str = Form(...)):
    """
    Endpoint para cargar un archivo CV (PDF).
    """
    try:
        print(f"DEBUG: Uploading CV: {file.filename}")
        # Verificar que el archivo es un PDF
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Solo se permiten archivos PDF")
        
        # Leer contenido del archivo
        content = await file.read()
        print(f"DEBUG: File size: {len(content)} bytes")
        
        # Inicializar CV RAG system si no existe
        global cv_rag_system
        if cv_rag_system is None:
            print("DEBUG: Creating new CV RAG system")
            cv_rag_system = CVRAGSystem(api_key)
        
        # Cargar CV
        result = await cv_rag_system.upload_cv(content, file.filename)
        print(f"DEBUG: Upload result: {result}")
        
        return result
        
    except Exception as e:
        print(f"DEBUG: Error in upload_cv: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# CV Indexing endpoint
@app.post("/api/index-cvs")
async def index_cvs(api_key: str = Form(...)):
    """
    Endpoint para indexar todos los CVs cargados y extraer perfiles de candidatos.
    """
    try:
        print(f"DEBUG: Indexing CVs with API key: {api_key[:10]}...")
        global cv_rag_system
        if cv_rag_system is None:
            print("DEBUG: CV RAG system is None")
            raise HTTPException(status_code=400, detail="No hay CVs cargados para indexar")
        
        print(f"DEBUG: CV RAG system exists, uploaded files: {cv_rag_system.uploaded_cvs}")
        result = await cv_rag_system.index_cvs()
        print(f"DEBUG: Index result: {result}")
        return result
        
    except Exception as e:
        print(f"DEBUG: Error in index_cvs: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# CV Query endpoint
@app.post("/api/query-cvs")
async def query_cvs(request: PDFQueryRequest):
    """
    Endpoint para hacer preguntas sobre los CVs indexados.
    """
    try:
        global cv_rag_system
        if cv_rag_system is None:
            raise HTTPException(status_code=400, detail="No hay CVs cargados")
        
        # Actualizar API key si es necesario
        if cv_rag_system.api_key != request.api_key:
            cv_rag_system = CVRAGSystem(request.api_key)
        
        result = await cv_rag_system.query_cvs(request.question, request.k)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get candidate profiles endpoint
@app.get("/api/candidate-profiles")
async def get_candidate_profiles():
    """
    Endpoint para obtener los perfiles de todos los candidatos.
    """
    global cv_rag_system
    if cv_rag_system is None:
        return {}
    
    return cv_rag_system.get_candidate_profiles()

# CV RAG Status endpoint
@app.get("/api/cv-rag-status")
async def get_cv_rag_status():
    """
    Endpoint para obtener el estado del sistema CV RAG.
    """
    global cv_rag_system
    if cv_rag_system is None:
        return {
            "cvs_uploaded": 0,
            "is_indexed": False,
            "uploaded_files": [],
            "candidates_count": 0,
            "candidates": []
        }
    
    return cv_rag_system.get_status()

# Clear CV RAG data endpoint
@app.post("/api/clear-cv-rag")
async def clear_cv_rag_data():
    """
    Endpoint para limpiar todos los datos del sistema CV RAG.
    """
    global cv_rag_system
    if cv_rag_system is None:
        return {"status": "success", "message": "No hay datos para limpiar"}
    
    result = cv_rag_system.clear_data()
    cv_rag_system = None
    return result

# Define a health check endpoint to verify API status
@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

# Entry point for running the application directly
if __name__ == "__main__":
    import uvicorn
    # Start the server on all network interfaces (0.0.0.0) on port 8000
    uvicorn.run(app, host="0.0.0.0", port=8000)
