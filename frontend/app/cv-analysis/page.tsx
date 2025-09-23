'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Settings, Key, MessageSquare, FileText, Database, Users, Briefcase, GraduationCap, Award, Globe } from 'lucide-react'
import ChatMessage from '@/components/ChatMessage'
import ApiKeyModal from '@/components/ApiKeyModal'
import CVAnalysis from '@/components/CVAnalysis'
import CandidateProfiles from '@/components/CandidateProfiles'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface CandidateProfile {
  name: string
  email: string
  phone: string
  experience_years: number
  skills: string[]
  education: string[]
  previous_companies: string[]
  languages: string[]
  certifications: string[]
}

export default function CVAnalysisPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [developerMessage, setDeveloperMessage] = useState('Eres un experto en recursos humanos especializado en análisis de CVs y evaluación de candidatos.')
  const [isLoading, setIsLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [model, setModel] = useState('gpt-4.1-mini')
  const [activeTab, setActiveTab] = useState<'analysis' | 'profiles'>('analysis')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // CV RAG State
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([])
  const [isIndexed, setIsIndexed] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isIndexing, setIsIndexing] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [indexStatus, setIndexStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [candidateProfiles, setCandidateProfiles] = useState<Record<string, CandidateProfile>>({})

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Verificar si hay una API key guardada
    const savedApiKey = localStorage.getItem('openai_api_key')
    if (savedApiKey) {
      setApiKey(savedApiKey)
    } else {
      setShowApiKeyModal(true)
    }
    
    // Verificar estado del CV RAG
    checkCVRAGStatus()
  }, [])

  const checkCVRAGStatus = async () => {
    try {
      const response = await fetch('/api/cv-rag-status')
      if (response.ok) {
        const data = await response.json()
        setUploadedFiles(data.uploaded_files || [])
        setIsIndexed(data.is_indexed || false)
      }
      
      // Obtener perfiles de candidatos
      const profilesResponse = await fetch('/api/candidate-profiles')
      if (profilesResponse.ok) {
        const profiles = await profilesResponse.json()
        setCandidateProfiles(profiles)
      }
    } catch (error) {
      console.error('Error checking CV RAG status:', error)
    }
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !apiKey || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          developer_message: developerMessage,
          user_message: inputMessage,
          model: model,
          api_key: apiKey
        })
      })

      if (!response.ok) {
        throw new Error('Error en la respuesta de la API')
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No se pudo leer la respuesta')

      let assistantMessage = ''
      const assistantMessageId = (Date.now() + 1).toString()
      
      // Agregar mensaje vacío del asistente
      setMessages(prev => [...prev, {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date()
      }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = new TextDecoder().decode(value)
        assistantMessage += chunk

        // Actualizar el mensaje del asistente con el contenido acumulado
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMessageId 
            ? { ...msg, content: assistantMessage }
            : msg
        ))
      }
    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Lo siento, hubo un error al procesar tu mensaje. Por favor, verifica tu API key e intenta de nuevo.',
        timestamp: new Date()
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
  }

  const saveApiKey = (key: string) => {
    setApiKey(key)
    localStorage.setItem('openai_api_key', key)
    setShowApiKeyModal(false)
  }

  // CV RAG Functions
  const handleCVUpload = async (file: File) => {
    setIsUploading(true)
    setUploadStatus('idle')
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('api_key', apiKey)
      
      const response = await fetch('/api/upload-cv', {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.status === 'uploaded') {
          setUploadStatus('success')
          await checkCVRAGStatus()
        } else {
          setUploadStatus('error')
          console.error('Error uploading CV:', data.message)
        }
      } else {
        setUploadStatus('error')
      }
    } catch (error) {
      console.error('Error uploading CV:', error)
      setUploadStatus('error')
    } finally {
      setIsUploading(false)
    }
  }

  const handleIndexCVs = async () => {
    setIsIndexing(true)
    setIndexStatus('idle')
    
    try {
      const formData = new FormData()
      formData.append('api_key', apiKey)
      
      const response = await fetch('/api/index-cvs', {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.status === 'success') {
          setIndexStatus('success')
          await checkCVRAGStatus()
        } else {
          setIndexStatus('error')
          console.error('Error indexing CVs:', data.message)
        }
      } else {
        setIndexStatus('error')
      }
    } catch (error) {
      console.error('Error indexing CVs:', error)
    } finally {
      setIsIndexing(false)
    }
  }

  const handleClearCVRAG = async () => {
    try {
      const response = await fetch('/api/clear-cv-rag', {
        method: 'POST'
      })
      
      if (response.ok) {
        setUploadedFiles([])
        setIsIndexed(false)
        setUploadStatus('idle')
        setIndexStatus('idle')
        setCandidateProfiles({})
      }
    } catch (error) {
      console.error('Error clearing CV RAG data:', error)
    }
  }

  return (
    <div className="flex flex-col h-screen max-w-7xl mx-auto bg-white dark:bg-gray-900 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-500 rounded-lg">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Análisis de CVs con IA
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Sistema RAG especializado para evaluación de candidatos
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowApiKeyModal(true)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            title="Configurar API Key"
          >
            <Key className="w-5 h-5" />
          </button>
          <button
            onClick={clearChat}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            title="Limpiar chat"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'analysis'
              ? 'text-green-600 border-b-2 border-green-600 bg-white dark:bg-gray-900'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Análisis de Candidatos</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('profiles')}
          className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'profiles'
              ? 'text-green-600 border-b-2 border-green-600 bg-white dark:bg-gray-900'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>Perfiles de Candidatos</span>
          </div>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'analysis' ? (
          <div className="flex h-full">
            {/* CV Upload Section */}
            <div className="w-1/3 p-4 border-r border-gray-200 dark:border-gray-700">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Gestión de CVs
                </h3>
                
                {/* Upload Area */}
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Cargar CVs
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Arrastra y suelta archivos PDF de CVs aquí
                  </p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleCVUpload(file)
                    }}
                    className="hidden"
                    id="cv-upload"
                    disabled={isUploading}
                  />
                  <label
                    htmlFor="cv-upload"
                    className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white ${
                      isUploading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 cursor-pointer'
                    } transition-colors`}
                  >
                    {isUploading ? 'Cargando...' : 'Seleccionar CVs'}
                  </label>
                </div>

                {/* Status */}
                {uploadStatus === 'success' && (
                  <div className="p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg text-sm">
                    ✓ CV cargado exitosamente
                  </div>
                )}
                {uploadStatus === 'error' && (
                  <div className="p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg text-sm">
                    ✗ Error al cargar el CV
                  </div>
                )}

                {/* Index Button */}
                {uploadedFiles.length > 0 && !isIndexed && (
                  <button
                    onClick={handleIndexCVs}
                    disabled={isIndexing}
                    className={`w-full px-4 py-2 rounded-lg font-medium transition-colors ${
                      isIndexing
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {isIndexing ? 'Indexando...' : `Indexar ${uploadedFiles.length} CVs`}
                  </button>
                )}

                {/* Index Status */}
                {indexStatus === 'success' && (
                  <div className="p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg text-sm">
                    ✓ CVs indexados exitosamente
                  </div>
                )}
                {indexStatus === 'error' && (
                  <div className="p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg text-sm">
                    ✗ Error al indexar CVs
                  </div>
                )}

                {/* Clear Button */}
                {uploadedFiles.length > 0 && (
                  <button
                    onClick={handleClearCVRAG}
                    className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                  >
                    Limpiar todos los datos
                  </button>
                )}

                {/* File List */}
                {uploadedFiles.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                      CVs cargados ({uploadedFiles.length})
                    </h4>
                    <div className="space-y-2">
                      {uploadedFiles.map((filename, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                            {filename}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* CV Analysis Section */}
            <div className="flex-1 p-4">
              <CVAnalysis
                apiKey={apiKey}
                isIndexed={isIndexed}
                candidateProfiles={candidateProfiles}
              />
            </div>
          </div>
        ) : (
          <div className="p-6">
            <CandidateProfiles profiles={candidateProfiles} />
          </div>
        )}
      </div>

      {/* API Key Modal */}
      {showApiKeyModal && (
        <ApiKeyModal
          onSave={saveApiKey}
          onClose={() => setShowApiKeyModal(false)}
          initialValue={apiKey}
        />
      )}
    </div>
  )
}
