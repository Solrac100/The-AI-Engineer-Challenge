'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Settings, Key, MessageSquare, FileText } from 'lucide-react'
import ChatMessage from '@/components/ChatMessage'
import ApiKeyModal from '@/components/ApiKeyModal'
import PDFUpload from '@/components/PDFUpload'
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
      const response = await fetch('/api/rag-status')
      if (response.ok) {
        const data = await response.json()
        setUploadedFiles(data.uploaded_files || [])
        setIsIndexed(data.is_indexed || false)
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
      const response = await fetch('/api/clear-rag', {
        method: 'POST'
      })
      
      if (response.ok) {
        setUploadedFiles([])
        setIsIndexed(false)
        setUploadStatus('idle')
        setIndexStatus('idle')
      }
    } catch (error) {
      console.error('Error clearing RAG data:', error)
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
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">AI Assistant</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Powered by GPT-4.1-nano</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowApiKeyModal(true)}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <Key className="w-4 h-4" />
            <span>API Key</span>
          </button>
          <button
            onClick={clearChat}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>Limpiar</span>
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
                      onClick={() => setInputMessage('¿Qué puedes hacer por mí?')}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      ¿Qué puedes hacer por mí?
                    </button>
                    <button
                      onClick={() => setInputMessage('Explícame sobre inteligencia artificial')}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      Explícame sobre IA
                    </button>
                    <button
                      onClick={() => setInputMessage('Ayúdame a escribir código')}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      Ayúdame a programar
                    </button>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Escribe tu mensaje aquí..."
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full">
            {/* PDF Upload Section */}
            <div className="w-1/3 p-4 border-r border-gray-200 dark:border-gray-700">
              <PDFUpload
                onUpload={handlePDFUpload}
                onIndex={handleIndexPDFs}
                onClear={handleClearRAG}
                isUploading={isUploading}
                isIndexing={isIndexing}
                uploadStatus={uploadStatus}
                indexStatus={indexStatus}
                uploadedFiles={uploadedFiles}
                isIndexed={isIndexed}
              />
            </div>
            
            {/* RAG Chat Section */}
            <div className="flex-1 p-4">
              <RAGChat
                apiKey={apiKey}
                isIndexed={isIndexed}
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
