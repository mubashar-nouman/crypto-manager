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
import { parseDecimal, roundToDecimals, divideDecimals, multiplyDecimals } from '@/lib/math-utils'

interface TradeFormProps {
  onTradeAdded: () => void
}

export function TradeForm({ onTradeAdded }: TradeFormProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    symbol: '',
    buy_price: '',
    usdt_amount: '',
    trade_date: new Date().toISOString().split('T')[0],
    notes: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    const supabase = createClient()

    try {
      const buyPrice = parseDecimal(formData.buy_price)
      const usdtAmount = parseDecimal(formData.usdt_amount)
      
      if (buyPrice <= 0 || usdtAmount <= 0) {
        alert('Please enter valid values')
        return
      }

      // Calculate quantity with precise decimal handling
      const quantity = divideDecimals(usdtAmount, buyPrice)

      // Insert trade
      const { error: tradeError } = await (supabase.from('trades') as any)
        .insert({
          user_id: user.id,
          symbol: formData.symbol.toUpperCase(),
          status: 'open',
          quantity: roundToDecimals(quantity, 8),
          buy_price: roundToDecimals(buyPrice, 2),
          usdt_amount: roundToDecimals(usdtAmount, 2),
          trade_date: formData.trade_date,
          notes: formData.notes || undefined
        })

      if (tradeError) throw tradeError

      // Reset form
      setFormData({
        symbol: '',
        buy_price: '',
        usdt_amount: '',
        trade_date: new Date().toISOString().split('T')[0],
        notes: ''
      })

      onTradeAdded()
    } catch (error) {
      console.error('Error adding trade:', error)
      alert('Error adding trade. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-white shadow-lg border-0 h-fit">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-t-lg pb-4">
        <CardTitle className="flex items-center gap-3 text-slate-900 text-lg">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Plus className="h-5 w-5 text-blue-600" />
          </div>
          Add New Trade (Buy)
        </CardTitle>
        <CardDescription className="text-slate-700 mt-2">
          Record your crypto buy transactions using USDT
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="symbol">Symbol (e.g., BTC, ETH)</Label>
            <Input
              id="symbol"
              value={formData.symbol}
              onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
              placeholder="BTC"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="buy_price">Buy Price (USDT)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="buy_price"
                  type="number"
                  step="0.01"
                  value={formData.buy_price}
                  onChange={(e) => setFormData({ ...formData, buy_price: e.target.value })}
                  placeholder="50000"
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="usdt_amount">Amount to Invest (USDT)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="usdt_amount"
                  type="number"
                  step="0.01"
                  value={formData.usdt_amount}
                  onChange={(e) => setFormData({ ...formData, usdt_amount: e.target.value })}
                  placeholder="100.00"
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Quantity to be purchased:</strong> {
                formData.buy_price && formData.usdt_amount && 
                !isNaN(parseFloat(formData.buy_price)) && 
                !isNaN(parseFloat(formData.usdt_amount)) 
                  ? divideDecimals(parseFloat(formData.usdt_amount), parseFloat(formData.buy_price)).toFixed(8)
                  : '0.00000000'
              } {formData.symbol || 'COIN'}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="trade_date">Trade Date</Label>
            <Input
              id="trade_date"
              type="date"
              value={formData.trade_date}
              onChange={(e) => setFormData({ ...formData, trade_date: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add any notes about this trade..."
              rows={3}
            />
          </div>
          <Button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200" 
            disabled={loading}
          >
            {loading ? 'Adding Trade...' : 'Add Trade'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
