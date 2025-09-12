'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { sendTestToUser } from '../_actions/push-actions'

interface SendTestButtonProps {
  userId?: string
}

export function SendTestButton({ userId }: SendTestButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; error?: string; data?: unknown } | null>(null)

const [resultsString, setResultsString] = useState<string>('')

useEffect(()=>{
  if (result) {
  setResultsString(JSON.stringify(result.data, null, 2))
  }
}, [result])

  async function handleSendTest() {
    if (!userId) {
      setResult({ success: false, error: 'No user selected' })
      return
    }

    setIsLoading(true)
    setResult(null)

    try {
      const response = await sendTestToUser(userId)
      setResult(response)
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send test notification'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Button 
        onClick={handleSendTest}
        disabled={isLoading || !userId}
        className="w-full"
      >
        {isLoading ? 'Sending...' : 'Send Test Notification'}
      </Button>
      
      {result && (
        <div className={`p-3 rounded text-sm ${
          result.success 
            ? 'bg-green-900/20 text-green-400 border border-green-800' 
            : 'bg-red-900/20 text-red-400 border border-red-800'
        }`}>
          {result.success ? (
            <div>
              <div className="font-medium">✓ Test notification sent successfully</div>
              {resultsString.length > 0 && (
                <pre className="mt-2 text-xs overflow-auto">
                  {resultsString}
                </pre>
              )}
            </div>
          ) : (
            <div className="font-medium">✗ {result.error}</div>
          )}
        </div>
      )}
      
      {!userId && (
        <p className="text-sm text-muted-foreground">
          Please select a user to send a test notification.
        </p>
      )}
    </div>
  )
}
