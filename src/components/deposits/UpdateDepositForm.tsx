'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DollarSign } from 'lucide-react'
import { parseDecimal, roundToDecimals } from '@/lib/math-utils'

interface Deposit {
  id: string
  amount: number
  deposit_date: string
  notes?: string
  created_at: string
}

interface UpdateDepositFormProps {
  deposit: Deposit
  onDepositUpdated: () => void
  onCancel: () => void
}

export function UpdateDepositForm({ deposit, onDepositUpdated, onCancel }: UpdateDepositFormProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: deposit.amount.toString(),
    deposit_date: deposit.deposit_date,
    notes: deposit.notes || ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    const supabase = createClient()

    try {
      const amount = parseDecimal(formData.amount)
      
      if (amount <= 0) {
        alert('Please enter a valid amount')
        return
      }

      // Update deposit
      const { error: depositError } = await supabase
        .from('deposits')
        .update({
          amount: roundToDecimals(amount, 2),
          deposit_date: formData.deposit_date,
          notes: formData.notes || null
        })
        .eq('id', deposit.id)
        .eq('user_id', user.id)

      if (depositError) throw depositError

      onDepositUpdated()
    } catch (error) {
      console.error('Error updating deposit:', error)
      alert('Error updating deposit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (USDT)</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="100.00"
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="deposit_date">Deposit Date</Label>
          <Input
            id="deposit_date"
            type="date"
            value={formData.deposit_date}
            onChange={(e) => setFormData({ ...formData, deposit_date: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notes (Optional)</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Add any notes about this deposit..."
            rows={3}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button 
            type="submit" 
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200" 
            disabled={loading}
          >
            {loading ? 'Updating Deposit...' : 'Update Deposit'}
          </Button>
          <Button 
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
