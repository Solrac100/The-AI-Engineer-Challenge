'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Settings, Key, MessageSquare, FileText, Database } from 'lucide-react'
import ChatMessage from '@/components/ChatMessage'
import ApiKeyModal from '@/components/ApiKeyModal'
import SmartPDFUpload from '@/components/SmartPDFUpload'
import RAGChat from '@/components/RAGChat'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [developerMessage, setDeveloperMessage] = useState('Eres un asistente de IA útil y amigable.')
  const [isLoading, setIsLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [model, setModel] = useState('gpt-4.1-mini')
  const [activeTab, setActiveTab] = useState<'chat' | 'rag'>('chat')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // RAG State
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([])
  const [isIndexed, setIsIndexed] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isIndexing, setIsIndexing] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [indexStatus, setIndexStatus] = useState<'idle' | 'success' | 'error'>('idle')
  
  // CV RAG State
  const [cvUploadedFiles, setCvUploadedFiles] = useState<string[]>([])
  const [cvIsIndexed, setCvIsIndexed] = useState(false)
  const [candidateProfiles, setCandidateProfiles] = useState<Record<string, any>>({})
  const [isCVMode, setIsCVMode] = useState(false)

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
    
    // Verificar estado del RAG
    checkRAGStatus()
  }, [])

  const checkRAGStatus = async () => {
    try {
      // Check regular RAG status
      const response = await fetch('/api/rag-status')
      if (response.ok) {
        const data = await response.json()
        setUploadedFiles(data.uploaded_files || [])
        setIsIndexed(data.is_indexed || false)
      }
      
      // Check CV RAG status
      const cvResponse = await fetch('/api/cv-rag-status')
      if (cvResponse.ok) {
        const cvData = await cvResponse.json()
        setCvUploadedFiles(cvData.uploaded_files || [])
        setCvIsIndexed(cvData.is_indexed || false)
        setIsCVMode(cvData.candidates_count > 0)
      }
      
      // Get candidate profiles
      const profilesResponse = await fetch('/api/candidate-profiles')
      if (profilesResponse.ok) {
        const profiles = await profilesResponse.json()
        setCandidateProfiles(profiles)
      }
    } catch (error) {
      console.error('Error checking RAG status:', error)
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

  // RAG Functions
  const handlePDFUpload = async (file: File) => {
    setIsUploading(true)
    setUploadStatus('idle')
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('api_key', apiKey)
      
      const response = await fetch('/api/upload-pdf', {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.status === 'uploaded') {
          setUploadStatus('success')
          await checkRAGStatus()
        } else {
          setUploadStatus('error')
          console.error('Error uploading PDF:', data.message)
        }
      } else {
        setUploadStatus('error')
      }
    } catch (error) {
      console.error('Error uploading PDF:', error)
      setUploadStatus('error')
    } finally {
      setIsUploading(false)
    }
  }

  const handleIndexPDFs = async () => {
    setIsIndexing(true)
    setIndexStatus('idle')
    
    try {
      const formData = new FormData()
      formData.append('api_key', apiKey)
      
      const response = await fetch('/api/index-pdfs', {
        method: 'POST',
        body: formData
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.status === 'success') {
          setIndexStatus('success')
          await checkRAGStatus()
        } else {
          setIndexStatus('error')
          console.error('Error indexing PDFs:', data.message)
        }
      } else {
        setIndexStatus('error')
      }
    } catch (error) {
      console.error('Error indexing PDFs:', error)
      setIndexStatus('error')
    } finally {
      setIsIndexing(false)
    }
  }

  const handleClearRAG = async () => {
    try {
      // Limpiar RAG normal
      const response = await fetch('/api/clear-rag', {
        method: 'POST'
      })
      
      // Limpiar CV RAG
      const cvResponse = await fetch('/api/clear-cv-rag', {
        method: 'POST'
      })
      
      if (response.ok) {
        setUploadedFiles([])
        setIsIndexed(false)
        setUploadStatus('idle')
        setIndexStatus('idle')
      }
      
      if (cvResponse.ok) {
        setCvUploadedFiles([])
        setCvIsIndexed(false)
        setCandidateProfiles({})
        setIsCVMode(false)
      }
    } catch (error) {
      console.error('Error clearing RAG data:', error)
    }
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
          await checkRAGStatus() // Esto también actualizará el estado de CVs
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

  const handleCVIndex = async () => {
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
          await checkRAGStatus()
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

  const handleCVClear = async () => {
    try {
      const response = await fetch('/api/clear-cv-rag', {
        method: 'POST'
      })
      
      if (response.ok) {
        setCvUploadedFiles([])
        setCvIsIndexed(false)
        setCandidateProfiles({})
        setIsCVMode(false)
        setUploadStatus('idle')
        setIndexStatus('idle')
      }
    } catch (error) {
      console.error('Error clearing CV RAG data:', error)
    }
  }

  return (
    <div className="flex flex-col h-screen max-w-6xl mx-auto bg-white dark:bg-gray-900 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-500 rounded-lg">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              AI Engineer Challenge
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isCVMode ? 'Modo Análisis de CVs' : 'Chat con GPT-4.1-nano + RAG con PDFs'}
            </p>
            {isCVMode && (
              <div className="mt-1 flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                  {cvUploadedFiles.length} CV{cvUploadedFiles.length !== 1 ? 's' : ''} cargado{cvUploadedFiles.length !== 1 ? 's' : ''}
                </span>
              </div>
            )}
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
          onClick={() => setActiveTab('chat')}
          className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'chat'
              ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-gray-900'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <MessageSquare className="w-4 h-4" />
            <span>Chat General</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('rag')}
          className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'rag'
              ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-gray-900'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>Chat con PDFs</span>
          </div>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'chat' ? (
          <div className="flex flex-col h-full">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="p-4 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
                    <Bot className="w-12 h-12 text-blue-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    ¡Hola! 👋
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                    Soy tu asistente de IA powered by GPT-4.1-nano. 
                    Puedes preguntarme cualquier cosa o pedirme ayuda con tareas.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button
                      onClick={() => setInputMessage('¿Cuál es la diferencia entre LangChain y LlamaIndex?')}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                    >
                      Pregunta de ejemplo
                    </button>
                    <button
                      onClick={() => setInputMessage('Explícame qué es la programación orientada a objetos')}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
                    >
                      Concepto técnico
                    </button>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))
              )}
              {isLoading && (
                <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  <span>Escribiendo...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Developer Message Input */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <div className="flex items-center space-x-2 mb-2">
                <Settings className="w-4 h-4 text-gray-500" />
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Mensaje del desarrollador (instrucciones del sistema):
                </label>
              </div>
              <textarea
                value={developerMessage}
                onChange={(e) => setDeveloperMessage(e.target.value)}
                placeholder="Eres un asistente de IA útil y amigable..."
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                rows={2}
              />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
              <div className="flex space-x-2">
                <div className="flex-1">
                  <textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Escribe tu mensaje aquí... (Enter para enviar, Shift+Enter para nueva línea)"
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    rows={3}
                    disabled={isLoading}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || !apiKey || isLoading}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>Enviar</span>
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Modelo: {model}</span>
                <span>Presiona Enter para enviar</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full">
            {/* Smart PDF Upload Section */}
            <div className="w-1/3 p-4 border-r border-gray-200 dark:border-gray-700">
              <SmartPDFUpload
                onUpload={handlePDFUpload}
                onIndex={handleIndexPDFs}
                onClear={handleClearRAG}
                isUploading={isUploading}
                isIndexing={isIndexing}
                uploadStatus={uploadStatus}
                indexStatus={indexStatus}
                uploadedFiles={uploadedFiles}
                isIndexed={isIndexed}
                onCVUpload={handleCVUpload}
                onCVIndex={handleCVIndex}
                onCVClear={handleCVClear}
                cvUploadedFiles={cvUploadedFiles}
                cvIsIndexed={cvIsIndexed}
                candidateProfiles={candidateProfiles}
              />
            </div>
            
            {/* RAG Chat Section */}
            <div className="flex-1 p-4">
              <RAGChat
                apiKey={apiKey}
                isIndexed={isCVMode ? cvIsIndexed : isIndexed}
                isCVMode={isCVMode}
                candidateProfiles={candidateProfiles}
                cvUploadedFiles={cvUploadedFiles}
              />
            </div>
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
