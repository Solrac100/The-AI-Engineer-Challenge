'use client'

import { useState } from 'react'
import { User, Mail, Phone, Briefcase, GraduationCap, Award, Globe, ChevronDown, ChevronUp } from 'lucide-react'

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

interface CandidateProfilesProps {
  profiles: Record<string, CandidateProfile>
}

export default function CandidateProfiles({ profiles }: CandidateProfilesProps) {
  const [expandedProfile, setExpandedProfile] = useState<string | null>(null)

  const toggleExpanded = (filename: string) => {
    setExpandedProfile(expandedProfile === filename ? null : filename)
  }

  const getSkillLevel = (skills: string[]) => {
    if (skills.length >= 10) return 'Experto'
    if (skills.length >= 5) return 'Intermedio'
    return 'Principiante'
  }

  const getExperienceLevel = (years: number) => {
    if (years >= 5) return 'Senior'
    if (years >= 2) return 'Mid-level'
    return 'Junior'
  }

  const getExperienceColor = (years: number) => {
    if (years >= 5) return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300'
    if (years >= 2) return 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-300'
    return 'text-orange-600 bg-orange-100 dark:bg-orange-900 dark:text-orange-300'
  }

  if (Object.keys(profiles).length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <User className="w-12 h-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          No hay candidatos cargados
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Carga algunos CVs para ver los perfiles de candidatos
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Perfiles de Candidatos
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {Object.keys(profiles).length} candidatos
        </span>
      </div>

      <div className="space-y-3">
        {Object.entries(profiles).map(([filename, profile]) => (
          <div
            key={filename}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            {/* Header */}
            <div
              className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              onClick={() => toggleExpanded(filename)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      {profile.name}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {profile.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getExperienceColor(profile.experience_years)}`}>
                    {getExperienceLevel(profile.experience_years)} ({profile.experience_years} años)
                  </span>
                  {expandedProfile === filename ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
            </div>

            {/* Expanded Content */}
            {expandedProfile === filename && (
              <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* Contact Info */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{profile.email}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{profile.phone}</span>
                    </div>
                  </div>

                  {/* Experience */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Briefcase className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {profile.experience_years} años de experiencia
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {profile.certifications.length} certificaciones
                      </span>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                {profile.skills.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                      <Award className="w-4 h-4 mr-2" />
                      Habilidades ({profile.skills.length})
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.slice(0, 8).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {profile.skills.length > 8 && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">
                          +{profile.skills.length - 8} más
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Education */}
                {profile.education.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                      <GraduationCap className="w-4 h-4 mr-2" />
                      Educación
                    </h5>
                    <div className="space-y-1">
                      {profile.education.slice(0, 3).map((edu, index) => (
                        <p key={index} className="text-sm text-gray-600 dark:text-gray-400">
                          • {edu}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Previous Companies */}
                {profile.previous_companies.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Empresas Anteriores
                    </h5>
                    <div className="space-y-1">
                      {profile.previous_companies.slice(0, 3).map((company, index) => (
                        <p key={index} className="text-sm text-gray-600 dark:text-gray-400">
                          • {company}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Languages */}
                {profile.languages.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                      <Globe className="w-4 h-4 mr-2" />
                      Idiomas
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {profile.languages.map((language, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-xs"
                        >
                          {language}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
