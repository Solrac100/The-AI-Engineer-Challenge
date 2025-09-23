"""
Sistema RAG especializado para análisis de CVs y evaluación de candidatos.
Utiliza la librería aimakerspace para embeddings y búsqueda vectorial.
"""

import os
import sys
import tempfile
import json
from typing import List, Optional, Dict, Any, Tuple
from pathlib import Path
from dataclasses import dataclass

# Agregar el directorio padre al path para importar aimakerspace
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from aimakerspace.text_utils import PDFLoader, CharacterTextSplitter
from aimakerspace.vectordatabase import VectorDatabase
from aimakerspace.openai_utils.embedding import EmbeddingModel
from aimakerspace.openai_utils.chatmodel import ChatOpenAI


@dataclass
class CandidateProfile:
    """Perfil de un candidato extraído del CV"""
    name: str
    email: str
    phone: str
    experience_years: int
    skills: List[str]
    education: List[str]
    previous_companies: List[str]
    languages: List[str]
    certifications: List[str]
    raw_text: str


class CVRAGSystem:
    """
    Sistema RAG especializado para análisis de CVs y evaluación de candidatos.
    """
    
    def __init__(self, api_key: str):
        """
        Inicializa el sistema RAG con la API key de OpenAI.
        
        Args:
            api_key: Clave API de OpenAI para embeddings y chat
        """
        self.api_key = api_key
        # Configurar la API key para ambos modelos
        os.environ["OPENAI_API_KEY"] = api_key
        self.embedding_model = EmbeddingModel()
        self.chat_model = ChatOpenAI()
        self.vector_db = VectorDatabase(embedding_model=self.embedding_model)
        self.text_splitter = CharacterTextSplitter(
            chunk_size=1500,  # Chunks más grandes para CVs
            chunk_overlap=300
        )
        self.uploaded_cvs: Dict[str, str] = {}  # filename -> filepath
        self.candidate_profiles: Dict[str, CandidateProfile] = {}  # filename -> profile
        self.is_indexed = False
    
    async def upload_cv(self, file_content: bytes, filename: str) -> Dict[str, Any]:
        """
        Carga un CV y lo guarda temporalmente.
        
        Args:
            file_content: Contenido del archivo CV en bytes
            filename: Nombre del archivo CV
            
        Returns:
            Dict con información del archivo cargado
        """
        # Crear directorio temporal si no existe
        temp_dir = Path(tempfile.gettempdir()) / "cv_rag"
        temp_dir.mkdir(exist_ok=True)
        
        # Guardar archivo temporalmente
        temp_file_path = temp_dir / filename
        with open(temp_file_path, "wb") as f:
            f.write(file_content)
        
        # Guardar referencia
        self.uploaded_cvs[filename] = str(temp_file_path)
        
        return {
            "filename": filename,
            "status": "uploaded",
            "message": f"CV {filename} cargado exitosamente"
        }
    
    async def extract_candidate_profile(self, filename: str) -> CandidateProfile:
        """
        Extrae información estructurada del CV usando LLM.
        
        Args:
            filename: Nombre del archivo CV
            
        Returns:
            CandidateProfile con información extraída
        """
        file_path = self.uploaded_cvs[filename]
        
        # Cargar CV
        pdf_loader = PDFLoader(file_path)
        pdf_loader.load_file()
        
        # Combinar todo el texto del CV
        # Los documentos ya son strings, no necesitamos acceder a page_content
        full_text = "\n".join(pdf_loader.documents)
        
        # Prompt para extraer información estructurada
        extraction_prompt = f"""Analiza el siguiente CV y extrae la información de manera estructurada. 
        Responde SOLO con un JSON válido, sin texto adicional.

        CV:
        {full_text}

        Extrae la siguiente información en formato JSON:
        {{
            "name": "Nombre completo del candidato",
            "email": "Email de contacto",
            "phone": "Teléfono de contacto",
            "experience_years": "Años de experiencia (número entero)",
            "skills": ["Lista de habilidades técnicas"],
            "education": ["Lista de títulos educativos"],
            "previous_companies": ["Lista de empresas donde trabajó"],
            "languages": ["Lista de idiomas que habla"],
            "certifications": ["Lista de certificaciones"]
        }}

        Si alguna información no está disponible, usa null o una lista vacía según corresponda."""

        messages = [
            {"role": "system", "content": "Eres un experto en recursos humanos especializado en extraer información de CVs. Responde SOLO con JSON válido."},
            {"role": "user", "content": extraction_prompt}
        ]
        
        response = self.chat_model.run(messages)
        
        try:
            # Limpiar la respuesta para obtener solo el JSON
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            json_str = response[json_start:json_end]
            
            profile_data = json.loads(json_str)
            
            return CandidateProfile(
                name=profile_data.get("name", "No disponible"),
                email=profile_data.get("email", "No disponible"),
                phone=profile_data.get("phone", "No disponible"),
                experience_years=profile_data.get("experience_years", 0),
                skills=profile_data.get("skills", []),
                education=profile_data.get("education", []),
                previous_companies=profile_data.get("previous_companies", []),
                languages=profile_data.get("languages", []),
                certifications=profile_data.get("certifications", []),
                raw_text=full_text
            )
        except Exception as e:
            # Si falla la extracción, crear un perfil básico
            return CandidateProfile(
                name="No disponible",
                email="No disponible",
                phone="No disponible",
                experience_years=0,
                skills=[],
                education=[],
                previous_companies=[],
                languages=[],
                certifications=[],
                raw_text=full_text
            )
    
    async def index_cvs(self) -> Dict[str, Any]:
        """
        Indexa todos los CVs cargados usando embeddings y extrae perfiles.
        
        Returns:
            Dict con información del proceso de indexación
        """
        if not self.uploaded_cvs:
            return {
                "status": "error",
                "message": "No hay CVs cargados para indexar"
            }
        
        try:
            all_text_chunks = []
            
            # Procesar cada CV
            for filename, file_path in self.uploaded_cvs.items():
                # Extraer perfil del candidato
                profile = await self.extract_candidate_profile(filename)
                self.candidate_profiles[filename] = profile
                
                # Cargar CV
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
                "message": f"Indexados {len(all_text_chunks)} chunks de {len(self.uploaded_cvs)} CVs",
                "chunks_count": len(all_text_chunks),
                "cvs_count": len(self.uploaded_cvs),
                "candidates": [profile.name for profile in self.candidate_profiles.values()]
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error al indexar CVs: {str(e)}"
            }
    
    async def query_cvs(self, question: str, k: int = 5) -> Dict[str, Any]:
        """
        Responde una pregunta basándose en el contexto de los CVs indexados.
        
        Args:
            question: Pregunta del usuario
            k: Número de chunks más relevantes a recuperar
            
        Returns:
            Dict con la respuesta y contexto relevante
        """
        if not self.is_indexed:
            return {
                "status": "error",
                "message": "Los CVs no han sido indexados. Por favor, indexa primero los CVs."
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
                    "message": "No se encontró información relevante en los CVs para responder tu pregunta."
                }
            
            # Construir contexto
            context = "\n\n".join(relevant_chunks)
            
            # Crear prompt especializado para análisis de CVs
            system_prompt = f"""Eres un experto en recursos humanos especializado en análisis de CVs y evaluación de candidatos.

INSTRUCCIONES IMPORTANTES:
- Analiza los CVs proporcionados para responder preguntas sobre candidatos
- Compara candidatos cuando sea apropiado
- Evalúa habilidades, experiencia y fit para posiciones específicas
- Proporciona recomendaciones basadas en los datos de los CVs
- Sé objetivo y basado en evidencia
- Si la información no está en el contexto, di claramente "No puedo responder esta pregunta basándome en los CVs proporcionados"

CONTEXTO DE LOS CVs:
{context}

INFORMACIÓN DE CANDIDATOS DISPONIBLES:
{self._get_candidates_summary()}

PREGUNTA DEL USUARIO: {question}"""
            
            # Generar respuesta usando el modelo de chat
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question}
            ]
            
            response = self.chat_model.run(messages)
            
            return {
                "status": "success",
                "answer": response,
                "context_chunks": len(relevant_chunks),
                "relevant_chunks": relevant_chunks[:2],  # Mostrar solo los primeros 2 chunks para debug
                "candidates_analyzed": len(self.candidate_profiles)
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error al procesar la pregunta: {str(e)}"
            }
    
    def _get_candidates_summary(self) -> str:
        """Genera un resumen de todos los candidatos disponibles"""
        summary = []
        for filename, profile in self.candidate_profiles.items():
            summary.append(f"""
Candidato: {profile.name}
- Años de experiencia: {profile.experience_years}
- Habilidades principales: {', '.join(profile.skills[:5])}
- Educación: {', '.join(profile.education[:2])}
- Empresas anteriores: {', '.join(profile.previous_companies[:3])}
""")
        return "\n".join(summary)
    
    def get_candidate_profiles(self) -> Dict[str, Dict[str, Any]]:
        """
        Obtiene los perfiles de todos los candidatos.
        
        Returns:
            Dict con perfiles de candidatos
        """
        profiles = {}
        for filename, profile in self.candidate_profiles.items():
            profiles[filename] = {
                "name": profile.name,
                "email": profile.email,
                "phone": profile.phone,
                "experience_years": profile.experience_years,
                "skills": profile.skills,
                "education": profile.education,
                "previous_companies": profile.previous_companies,
                "languages": profile.languages,
                "certifications": profile.certifications
            }
        return profiles
    
    def get_status(self) -> Dict[str, Any]:
        """
        Obtiene el estado actual del sistema RAG.
        
        Returns:
            Dict con el estado del sistema
        """
        return {
            "cvs_uploaded": len(self.uploaded_cvs),
            "is_indexed": self.is_indexed,
            "uploaded_files": list(self.uploaded_cvs.keys()),
            "candidates_count": len(self.candidate_profiles),
            "candidates": [profile.name for profile in self.candidate_profiles.values()]
        }
    
    def clear_data(self) -> Dict[str, Any]:
        """
        Limpia todos los datos cargados e indexados.
        
        Returns:
            Dict con confirmación de limpieza
        """
        # Limpiar archivos temporales
        for file_path in self.uploaded_cvs.values():
            try:
                os.remove(file_path)
            except:
                pass
        
        # Resetear estado
        self.uploaded_cvs.clear()
        self.candidate_profiles.clear()
        self.vector_db = VectorDatabase(embedding_model=self.embedding_model)
        self.is_indexed = False
        
        return {
            "status": "success",
            "message": "Datos limpiados exitosamente"
        }
