'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

interface PDFUploadProps {
  onUpload: (file: File) => Promise<void>
  onIndex: () => Promise<void>
  onClear: () => Promise<void>
  isUploading: boolean
  isIndexing: boolean
  uploadStatus: 'idle' | 'success' | 'error'
  indexStatus: 'idle' | 'success' | 'error'
  uploadedFiles: string[]
  isIndexed: boolean
}

export default function PDFUpload({
  onUpload,
  onIndex,
  onClear,
  isUploading,
  isIndexing,
  uploadStatus,
  indexStatus,
  uploadedFiles,
  isIndexed
}: PDFUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/pdf') {
        onUpload(file)
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.type === 'application/pdf') {
        onUpload(file)
      }
    }
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center space-x-2 mb-4">
        <FileText className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Cargar PDFs para RAG
        </h3>
      </div>

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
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
          <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <Upload className="w-6 h-6 text-blue-500" />
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900 dark:text-white">
              Arrastra tu PDF aquí
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              o{' '}
              <button
                onClick={openFileDialog}
                className="text-blue-500 hover:text-blue-600 font-medium"
              >
                haz clic para seleccionar
              </button>
            </p>
          </div>
          
          <p className="text-xs text-gray-400">
            Solo archivos PDF, máximo 10MB
          </p>
        </div>
      </div>

      {/* Upload Status */}
      {isUploading && (
        <div className="mt-4 flex items-center space-x-2 text-blue-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Cargando PDF...</span>
        </div>
      )}

      {uploadStatus === 'success' && (
        <div className="mt-4 flex items-center space-x-2 text-green-500">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm">PDF cargado exitosamente</span>
        </div>
      )}

      {uploadStatus === 'error' && (
        <div className="mt-4 flex items-center space-x-2 text-red-500">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">Error al cargar el PDF</span>
        </div>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Archivos cargados:
          </h4>
          <div className="space-y-2">
            {uploadedFiles.map((filename, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 rounded-lg p-2"
              >
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {filename}
                  </span>
                </div>
                {isIndexed && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex space-x-3">
        <button
          onClick={onIndex}
          disabled={uploadedFiles.length === 0 || isIndexing || isUploading}
          className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
        >
          {isIndexing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Indexando...</span>
            </>
          ) : (
            <span>Indexar PDFs</span>
          )}
        </button>

        <button
          onClick={onClear}
          disabled={uploadedFiles.length === 0 || isIndexing || isUploading}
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
          <span className="text-sm">PDFs indexados exitosamente. ¡Ya puedes hacer preguntas!</span>
        </div>
      )}

      {indexStatus === 'error' && (
        <div className="mt-4 flex items-center space-x-2 text-red-500">
          <AlertCircle className="w-4 h-4" />
          <div className="text-sm">
            <p>Error al indexar los PDFs</p>
            <p className="text-xs text-red-400 mt-1">
              Verifica tu API key de OpenAI y que tengas cuota disponible
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
