"""
Sistema RAG para procesar PDFs y responder preguntas basadas en el contexto.
Utiliza la librería aimakerspace para embeddings y búsqueda vectorial.
"""

import os
import sys
import tempfile
from typing import List, Optional, Dict, Any
from pathlib import Path

# Agregar el directorio padre al path para importar aimakerspace
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from aimakerspace.text_utils import PDFLoader, CharacterTextSplitter
from aimakerspace.vectordatabase import VectorDatabase
from aimakerspace.openai_utils.embedding import EmbeddingModel
from aimakerspace.openai_utils.chatmodel import ChatOpenAI


class PDFRAGSystem:
    """
    Sistema RAG completo para procesar PDFs y responder preguntas.
    """
    
    def __init__(self, api_key: str):
        """
        Inicializa el sistema RAG con la API key de OpenAI.
        
        Args:
            api_key: Clave API de OpenAI para embeddings y chat
        """
        self.api_key = api_key
        self.embedding_model = EmbeddingModel(api_key=api_key)
        # Configurar la API key para ChatOpenAI
        os.environ["OPENAI_API_KEY"] = api_key
        self.chat_model = ChatOpenAI()
        self.vector_db = VectorDatabase(embedding_model=self.embedding_model)
        self.text_splitter = CharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
        self.uploaded_pdfs: Dict[str, str] = {}  # filename -> filepath
        self.is_indexed = False
    
    async def upload_pdf(self, file_content: bytes, filename: str) -> Dict[str, Any]:
        """
        Carga un PDF y lo guarda temporalmente.
        
        Args:
            file_content: Contenido del archivo PDF en bytes
            filename: Nombre del archivo PDF
            
        Returns:
            Dict con información del archivo cargado
        """
        # Crear directorio temporal si no existe
        temp_dir = Path(tempfile.gettempdir()) / "pdf_rag"
        temp_dir.mkdir(exist_ok=True)
        
        # Guardar archivo temporalmente
        temp_file_path = temp_dir / filename
        with open(temp_file_path, "wb") as f:
            f.write(file_content)
        
        # Guardar referencia
        self.uploaded_pdfs[filename] = str(temp_file_path)
        
        return {
            "filename": filename,
            "status": "uploaded",
            "message": f"PDF {filename} cargado exitosamente"
        }
    
    async def index_pdfs(self) -> Dict[str, Any]:
        """
        Indexa todos los PDFs cargados usando embeddings.
        
        Returns:
            Dict con información del proceso de indexación
        """
        if not self.uploaded_pdfs:
            return {
                "status": "error",
                "message": "No hay PDFs cargados para indexar"
            }
        
        try:
            all_text_chunks = []
            
            # Procesar cada PDF
            for filename, file_path in self.uploaded_pdfs.items():
                # Cargar PDF
                pdf_loader = PDFLoader(file_path)
                pdf_loader.load_file()
                
                # Dividir en chunks
                chunks = self.text_splitter.split_texts(pdf_loader.documents)
                all_text_chunks.extend(chunks)
            
            # Crear embeddings y construir base de datos vectorial
            await self.vector_db.abuild_from_list(all_text_chunks)
            self.is_indexed = True
            
            return {
                "status": "success",
                "message": f"Indexados {len(all_text_chunks)} chunks de {len(self.uploaded_pdfs)} PDFs",
                "chunks_count": len(all_text_chunks),
                "pdfs_count": len(self.uploaded_pdfs)
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error al indexar PDFs: {str(e)}"
            }
    
    async def query_pdf(self, question: str, k: int = 5) -> Dict[str, Any]:
        """
        Responde una pregunta basándose en el contexto de los PDFs indexados.
        
        Args:
            question: Pregunta del usuario
            k: Número de chunks más relevantes a recuperar
            
        Returns:
            Dict con la respuesta y contexto relevante
        """
        if not self.is_indexed:
            return {
                "status": "error",
                "message": "Los PDFs no han sido indexados. Por favor, indexa primero los PDFs."
            }
        
        try:
            # Buscar chunks relevantes
            relevant_chunks = self.vector_db.search_by_text(
                question, 
                k=k, 
                return_as_text=True
            )
            
            if not relevant_chunks:
                return {
                    "status": "error",
                    "message": "No se encontró información relevante en los PDFs para responder tu pregunta."
                }
            
            # Construir contexto
            context = "\n\n".join(relevant_chunks)
            
            # Crear prompt para el LLM
            system_prompt = f"""Eres un asistente especializado en responder preguntas basándote únicamente en el contexto proporcionado de documentos PDF.

INSTRUCCIONES IMPORTANTES:
- Solo responde basándote en la información del contexto proporcionado
- Si la información no está en el contexto, di claramente "No puedo responder esta pregunta basándome en el contenido de los PDFs proporcionados"
- Sé preciso y cita información específica del contexto cuando sea posible
- Mantén un tono profesional y útil

CONTEXTO DE LOS PDFs:
{context}

PREGUNTA DEL USUARIO: {question}"""
            
            # Generar respuesta usando el modelo de chat
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question}
            ]
            
            # Usar el método run síncrono ya que no hay método async en ChatOpenAI
            response = self.chat_model.run(messages)
            
            return {
                "status": "success",
                "answer": response,
                "context_chunks": len(relevant_chunks),
                "relevant_chunks": relevant_chunks[:2]  # Mostrar solo los primeros 2 chunks para debug
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error al procesar la pregunta: {str(e)}"
            }
    
    def get_status(self) -> Dict[str, Any]:
        """
        Obtiene el estado actual del sistema RAG.
        
        Returns:
            Dict con el estado del sistema
        """
        return {
            "pdfs_uploaded": len(self.uploaded_pdfs),
            "is_indexed": self.is_indexed,
            "uploaded_files": list(self.uploaded_pdfs.keys())
        }
    
    def clear_data(self) -> Dict[str, Any]:
        """
        Limpia todos los datos cargados e indexados.
        
        Returns:
            Dict con confirmación de limpieza
        """
        # Limpiar archivos temporales
        for file_path in self.uploaded_pdfs.values():
            try:
                os.remove(file_path)
            except:
                pass
        
        # Resetear estado
        self.uploaded_pdfs.clear()
        self.vector_db = VectorDatabase(embedding_model=self.embedding_model)
        self.is_indexed = False
        
        return {
            "status": "success",
            "message": "Datos limpiados exitosamente"
        }
