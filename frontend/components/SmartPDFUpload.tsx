'use client'

import { useState, useRef, useEffect } from 'react'
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2, Users, Brain } from 'lucide-react'

interface SmartPDFUploadProps {
  onUpload: (file: File) => Promise<void>
  onIndex: () => Promise<void>
  onClear: () => Promise<void>
  isUploading: boolean
  isIndexing: boolean
  uploadStatus: 'idle' | 'success' | 'error'
  indexStatus: 'idle' | 'success' | 'error'
  uploadedFiles: string[]
  isIndexed: boolean
  // CV-specific props
  onCVUpload?: (file: File) => Promise<void>
  onCVIndex?: () => Promise<void>
  onCVClear?: () => Promise<void>
  cvUploadedFiles?: string[]
  cvIsIndexed?: boolean
  candidateProfiles?: Record<string, any>
}

export default function SmartPDFUpload({
  onUpload,
  onIndex,
  onClear,
  isUploading,
  isIndexing,
  uploadStatus,
  indexStatus,
  uploadedFiles,
  isIndexed,
  onCVUpload,
  onCVIndex,
  onCVClear,
  cvUploadedFiles = [],
  cvIsIndexed = false,
  candidateProfiles = {}
}: SmartPDFUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [isCVMode, setIsCVMode] = useState(false)
  const [detectedCVs, setDetectedCVs] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Detectar si hay CVs cargados
  useEffect(() => {
    const hasCVs = cvUploadedFiles.length > 0
    const hasRegularPDFs = uploadedFiles.length > 0
    const newCVMode = hasCVs || (hasRegularPDFs && detectedCVs.length > 0)
    console.log(`DEBUG: CV Mode check - hasCVs: ${hasCVs}, hasRegularPDFs: ${hasRegularPDFs}, detectedCVs: ${detectedCVs.length}, newCVMode: ${newCVMode}`)
    setIsCVMode(newCVMode)
  }, [cvUploadedFiles, uploadedFiles, detectedCVs])

  const detectIfCV = async (filename: string): Promise<boolean> => {
    // Palabras clave que indican que es un CV
    const cvKeywords = [
      'cv', 'curriculum', 'vitae', 'resume', 'perfil', 'candidato',
      'experiencia', 'habilidades', 'educacion', 'formacion',
      'telefono', 'email', 'contacto', 'objetivo', 'perfil profesional'
    ]
    
    const lowerFilename = filename.toLowerCase()
    return cvKeywords.some(keyword => lowerFilename.includes(keyword))
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/pdf') {
        await handleFileUpload(file)
      }
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.type === 'application/pdf') {
        await handleFileUpload(file)
      }
    }
  }

  const handleFileUpload = async (file: File) => {
    const isCV = await detectIfCV(file.name)
    console.log(`DEBUG: File ${file.name} detected as CV: ${isCV}`)
    
    if (isCV) {
      setDetectedCVs(prev => [...prev, file.name])
      console.log(`DEBUG: Added ${file.name} to detected CVs`)
      if (onCVUpload) {
        console.log(`DEBUG: Calling onCVUpload for ${file.name}`)
        await onCVUpload(file)
      }
    } else {
      console.log(`DEBUG: Calling onUpload for ${file.name}`)
      await onUpload(file)
    }
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  const getCurrentFiles = () => {
    return isCVMode ? cvUploadedFiles : uploadedFiles
  }

  const getCurrentIndexed = () => {
    return isCVMode ? cvIsIndexed : isIndexed
  }

  const getCurrentIndexFunction = () => {
    return isCVMode ? onCVIndex : onIndex
  }

  const getCurrentClearFunction = () => {
    return isCVMode ? onCVClear : onClear
  }

  const getCurrentIndexing = () => {
    return isIndexing // Ambos usan el mismo estado por simplicidad
  }

  const getCurrentUploading = () => {
    return isUploading // Ambos usan el mismo estado por simplicidad
  }

  const currentFiles = getCurrentFiles()
  const currentIndexed = getCurrentIndexed()
  const currentIndexFunction = getCurrentIndexFunction()
  const currentClearFunction = getCurrentClearFunction()
  const currentIndexing = getCurrentIndexing()
  const currentUploading = getCurrentUploading()

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {isCVMode ? (
            <>
              <Users className="w-5 h-5 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Análisis de CVs con IA
              </h3>
            </>
          ) : (
            <>
              <FileText className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Cargar PDFs para RAG
              </h3>
            </>
          )}
        </div>
        
        {isCVMode && (
          <div className="flex items-center space-x-2 text-green-600 bg-green-100 dark:bg-green-900 px-3 py-1 rounded-full text-sm">
            <Brain className="w-4 h-4" />
            <span>Modo CV Detectado</span>
          </div>
        )}
      </div>

      {/* Mode Info */}
      {isCVMode && (
        <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-start space-x-2">
            <Users className="w-4 h-4 text-green-600 mt-0.5" />
            <div className="text-sm">
              <p className="text-green-800 dark:text-green-200 font-medium">
                Sistema de Análisis de CVs Activado
              </p>
              <p className="text-green-700 dark:text-green-300 mt-1">
                Los PDFs se procesarán como CVs y podrás hacer preguntas especializadas como:
                &quot;¿Quién es el mejor para desarrollo web junior?&quot; o &quot;Compara las habilidades de todos los candidatos&quot;
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? isCVMode 
              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
              : 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : isCVMode
              ? 'border-green-300 dark:border-green-600 hover:border-green-400 dark:hover:border-green-500'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <div className="space-y-4">
          <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center ${
            isCVMode 
              ? 'bg-green-100 dark:bg-green-900' 
              : 'bg-blue-100 dark:bg-blue-900'
          }`}>
            {isCVMode ? (
              <Users className="w-6 h-6 text-green-500" />
            ) : (
              <Upload className="w-6 h-6 text-blue-500" />
            )}
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900 dark:text-white">
              {isCVMode ? 'Arrastra CVs aquí' : 'Arrastra tu PDF aquí'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              o{' '}
              <button
                onClick={openFileDialog}
                className={`font-medium ${
                  isCVMode 
                    ? 'text-green-500 hover:text-green-600' 
                    : 'text-blue-500 hover:text-blue-600'
                }`}
              >
                haz clic para seleccionar
              </button>
            </p>
          </div>
          
          <p className="text-xs text-gray-400">
            Solo archivos PDF, máximo 10MB
            {isCVMode && ' • Se detectarán automáticamente como CVs'}
          </p>
        </div>
      </div>

      {/* Upload Status */}
      {currentUploading && (
        <div className={`mt-4 flex items-center space-x-2 ${
          isCVMode ? 'text-green-500' : 'text-blue-500'
        }`}>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">
            {isCVMode ? 'Cargando CV...' : 'Cargando PDF...'}
          </span>
        </div>
      )}

      {uploadStatus === 'success' && (
        <div className="mt-4 flex items-center space-x-2 text-green-500">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm">
            {isCVMode ? 'CV cargado exitosamente' : 'PDF cargado exitosamente'}
          </span>
        </div>
      )}

      {uploadStatus === 'error' && (
        <div className="mt-4 flex items-center space-x-2 text-red-500">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">
            {isCVMode ? 'Error al cargar el CV' : 'Error al cargar el PDF'}
          </span>
        </div>
      )}

      {/* Uploaded Files */}
      {currentFiles.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {isCVMode ? 'CVs cargados:' : 'Archivos cargados:'}
          </h4>
          <div className="space-y-2">
            {currentFiles.map((filename, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 rounded-lg p-2"
              >
                <div className="flex items-center space-x-2">
                  {isCVMode ? (
                    <Users className="w-4 h-4 text-green-500" />
                  ) : (
                    <FileText className="w-4 h-4 text-gray-500" />
                  )}
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {filename}
                  </span>
                </div>
                {currentIndexed && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Candidate Profiles Summary */}
      {isCVMode && Object.keys(candidateProfiles).length > 0 && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <Users className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-800 dark:text-green-200">
              Perfiles de Candidatos Extraídos
            </span>
          </div>
          <div className="text-sm text-green-700 dark:text-green-300">
            {Object.keys(candidateProfiles).length} candidatos analizados automáticamente
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex space-x-3">
        <button
          onClick={currentIndexFunction}
          disabled={currentFiles.length === 0 || currentIndexing || currentUploading}
          className={`flex-1 px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2 ${
            isCVMode
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {currentIndexing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isCVMode ? 'Analizando CVs...' : 'Indexando...'}</span>
            </>
          ) : (
            <span>{isCVMode ? 'Analizar CVs' : 'Indexar PDFs'}</span>
          )}
        </button>

        <button
          onClick={currentClearFunction}
          disabled={currentFiles.length === 0 || currentIndexing || currentUploading}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
        >
          <X className="w-4 h-4" />
          <span>Limpiar</span>
        </button>
      </div>

      {/* Index Status */}
      {indexStatus === 'success' && (
        <div className="mt-4 flex items-center space-x-2 text-green-500">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm">
            {isCVMode 
              ? 'CVs analizados exitosamente. ¡Ya puedes hacer preguntas sobre candidatos!' 
              : 'PDFs indexados exitosamente. ¡Ya puedes hacer preguntas!'
            }
          </span>
        </div>
      )}

      {indexStatus === 'error' && (
        <div className="mt-4 flex items-center space-x-2 text-red-500">
          <AlertCircle className="w-4 h-4" />
          <div className="text-sm">
            <p>{isCVMode ? 'Error al analizar los CVs' : 'Error al indexar los PDFs'}</p>
            <p className="text-xs text-red-400 mt-1">
              Verifica tu API key de OpenAI y que tengas cuota disponible
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
