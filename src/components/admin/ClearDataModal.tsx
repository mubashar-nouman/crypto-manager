'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useAuth } from '@/contexts/AuthContext'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertTriangle, Loader2 } from 'lucide-react'

interface ClearDataModalProps {
  isOpen: boolean
  onClose: () => void
  onDataCleared: () => void
}

// No hardcoded password - will use user's actual password

export default function ClearDataModal({ isOpen, onClose, onDataCleared }: ClearDataModalProps) {
  const { user } = useAuth()
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setError('You must be logged in to clear data')
      return
    }

    if (!password.trim()) {
      setError('Please enter your password')
      return
    }

    // Verify password with Supabase Auth
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: user.email!,
      password: password
    })

    if (authError) {
      setError('Incorrect password')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      // Delete user data (but keep user profile)
      const deleteOperations = [
        { table: 'deposits', error: 'Failed to delete deposits' },
        { table: 'trades', error: 'Failed to delete trades' },
        { table: 'portfolio', error: 'Failed to delete portfolio' }
      ]

      for (const { table, error: errorMsg } of deleteOperations) {
        const { error } = await supabase
          .from(table)
          .delete()
          .eq('user_id', user.id)

        if (error) {
          console.error(`Error deleting ${table}:`, error)
          throw new Error(errorMsg)
        }
      }

      // Success
      onDataCleared()
      onClose()
      setPassword('')
      setError('')
      
      // Show success message
      alert('All portfolio data has been successfully cleared! Your account remains active.')
      
    } catch (error) {
      console.error('Error clearing data:', error)
      setError(error instanceof Error ? error.message : 'Failed to clear data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setPassword('')
      setError('')
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-white border-red-200">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-800">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            Clear Portfolio Data
          </DialogTitle>
          <DialogDescription>
            This action will permanently delete your portfolio data including:
            <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
              <li>All deposits</li>
              <li>All trades (open and closed)</li>
              <li>All portfolio entries</li>
            </ul>
            <p className="mt-2 text-sm text-green-600">
              <strong>Your account and profile will remain active.</strong>
            </p>
            <strong className="text-red-600">This action cannot be undone!</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2 mt-1">
            <Label htmlFor="password">
              Enter your account password to confirm:
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your account password"
              disabled={isLoading}
              className="border-red-200 focus:border-red-400"
            />
            <p className="text-xs mt-2 text-muted-foreground">
              This will verify your identity before clearing data
            </p>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isLoading || !password.trim()}
              className="bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Clearing Data...
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Clear Portfolio Data
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
