'use client'

import { useEffect, useState } from 'react'

interface EnvVar {
  name: string
  value: string
}

export default function DevVarsPage() {
  const [envVars, setEnvVars] = useState<EnvVar[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchEnvVars() {
      try {
        const response = await fetch('/api/dev/env-vars')
        if (response.ok) {
          const data = await response.json()
          setEnvVars(data)
        }
      } catch (error) {
        console.error('Failed to fetch environment variables:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchEnvVars()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Environment Variables</h1>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="space-y-3">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="h-8 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Environment Variables</h1>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">
                All Environment Variables ({envVars.length})
              </h2>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {envVars.map((envVar, index) => (
              <div key={index} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-sm font-medium text-gray-900">
                        {envVar.name}
                      </span>
                    </div>
                    <div className="mt-1">
                      <span className="font-mono text-sm text-gray-600 break-all">
                        {envVar.value}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
