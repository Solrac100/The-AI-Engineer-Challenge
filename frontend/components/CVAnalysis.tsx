'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, FileText, AlertCircle, Users, Briefcase, GraduationCap, Award, Globe } from 'lucide-react'
import ChatMessage from '@/components/ChatMessage'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  context?: string[]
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

interface CVAnalysisProps {
  apiKey: string
  isIndexed: boolean
  candidateProfiles: Record<string, CandidateProfile>
}

export default function CVAnalysis({ apiKey, isIndexed, candidateProfiles }: CVAnalysisProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !apiKey || isLoading || !isIndexed) return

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
      const response = await fetch('/api/query-cvs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: inputMessage,
          api_key: apiKey,
          k: 5
        })
      })

      if (!response.ok) {
        throw new Error('Error en la respuesta de la API')
      }

      const data = await response.json()

      if (data.status === 'error') {
        throw new Error(data.message)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer,
        timestamp: new Date(),
        context: data.relevant_chunks
      }

      setMessages(prev => [...prev, assistantMessage])

    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Lo siento, hubo un error al procesar tu pregunta: ${error instanceof Error ? error.message : 'Error desconocido'}`,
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

  const getCandidateCount = () => {
    return Object.keys(candidateProfiles).length
  }

  const getTotalExperience = () => {
    return Object.values(candidateProfiles).reduce((sum, profile) => sum + profile.experience_years, 0)
  }

  const getTopSkills = () => {
    const skillCounts: Record<string, number> = {}
    Object.values(candidateProfiles).forEach(profile => {
      profile.skills.forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1
      })
    })
    return Object.entries(skillCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([skill]) => skill)
  }

  if (!isIndexed) {
    return (
      <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-6 text-center">
          <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            CVs no indexados
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Por favor, carga e indexa algunos CVs antes de comenzar el análisis.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-500 rounded-lg">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Análisis de CVs
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {getCandidateCount()} candidatos analizados
            </p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          title="Limpiar chat"
        >
          <User className="w-5 h-5" />
        </button>
      </div>

      {/* Stats Bar */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="flex flex-col items-center">
            <Briefcase className="w-5 h-5 text-blue-500 mb-1" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">{getTotalExperience()}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Años totales</span>
          </div>
          <div className="flex flex-col items-center">
            <GraduationCap className="w-5 h-5 text-green-500 mb-1" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">{getTopSkills().length}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Habilidades top</span>
          </div>
          <div className="flex flex-col items-center">
            <Award className="w-5 h-5 text-purple-500 mb-1" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {Object.values(candidateProfiles).reduce((sum, profile) => sum + profile.certifications.length, 0)}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Certificaciones</span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="p-4 bg-green-100 dark:bg-green-900 rounded-full mb-4">
              <Users className="w-12 h-12 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              ¡Analiza los candidatos! 👥
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
              Haz preguntas sobre los candidatos, compara sus perfiles, 
              evalúa habilidades y encuentra el mejor fit para posiciones específicas.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => setInputMessage('¿Quién es el mejor candidato para desarrollo web junior?')}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
              >
                Mejor para web dev
              </button>
              <button
                onClick={() => setInputMessage('Compara las habilidades técnicas de todos los candidatos')}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                Comparar habilidades
              </button>
              <button
                onClick={() => setInputMessage('¿Quién tiene más experiencia en Python?')}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm"
              >
                Experiencia Python
              </button>
              <button
                onClick={() => setInputMessage('Recomienda el mejor candidato para un puesto senior')}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
              >
                Puesto senior
              </button>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id}>
              <ChatMessage message={message} />
              {message.context && message.context.length > 0 && (
                <div className="mt-2 ml-12 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                      Contexto relevante:
                    </span>
                  </div>
                  <div className="space-y-1">
                    {message.context.slice(0, 2).map((chunk, index) => (
                      <p key={index} className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                        {chunk.substring(0, 200)}...
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500"></div>
            <span>Analizando candidatos...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex space-x-2">
          <div className="flex-1">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Pregunta sobre los candidatos (ej: ¿quién es el mejor para desarrollo web?)..."
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              rows={3}
              disabled={isLoading}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || !apiKey || isLoading}
            className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            <Send className="w-5 h-5" />
            <span>Analizar</span>
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Basado en {getCandidateCount()} CVs indexados</span>
          <span>Presiona Enter para enviar</span>
        </div>
      </div>
    </div>
  )
}
