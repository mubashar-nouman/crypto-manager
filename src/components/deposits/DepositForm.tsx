'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, DollarSign } from 'lucide-react'
import { parseDecimal, roundToDecimals } from '@/lib/math-utils'

interface DepositFormProps {
  onDepositAdded: () => void
}

export function DepositForm({ onDepositAdded }: DepositFormProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    deposit_date: new Date().toISOString().split('T')[0],
    notes: ''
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

      const { error } = await supabase
        .from('deposits')
        .insert({
          user_id: user.id,
          amount: roundToDecimals(amount, 2),
          deposit_date: formData.deposit_date,
          notes: formData.notes || null
        })

      if (error) throw error

      // Reset form
      setFormData({
        amount: '',
        deposit_date: new Date().toISOString().split('T')[0],
        notes: ''
      })

      onDepositAdded()
    } catch (error) {
      console.error('Error adding deposit:', error)
      alert('Error adding deposit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-white shadow-lg border-0 h-fit">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-t-lg pb-4">
        <CardTitle className="flex items-center gap-3 text-slate-900 text-lg">
          <div className="p-2 bg-green-100 rounded-lg">
            <Plus className="h-5 w-5 text-green-600" />
          </div>
          Add USDT Deposit
        </CardTitle>
        <CardDescription className="text-slate-700 mt-2">
          Record your USDT deposits to track your total invested amount
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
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
          <Button 
            type="submit" 
            className="w-full bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-200" 
            disabled={loading}
          >
            {loading ? 'Adding Deposit...' : 'Add Deposit'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
