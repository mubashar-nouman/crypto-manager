'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, X } from 'lucide-react'
import { parseDecimal, roundToDecimals, multiplyDecimals, subtractDecimals } from '@/lib/math-utils'

interface Trade {
  id: string
  symbol: string
  quantity: number
  buy_price: number
  usdt_amount: number
  trade_date: string
  notes?: string
}

interface CloseTradeFormProps {
  onTradeClosed: () => void
}

export function CloseTradeForm({ onTradeClosed }: CloseTradeFormProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [openTrades, setOpenTrades] = useState<Trade[]>([])
  const [selectedTradeId, setSelectedTradeId] = useState('')
  const [formData, setFormData] = useState({
    sell_price: '',
    close_date: new Date().toISOString().split('T')[0]
  })

  const fetchOpenTrades = async () => {
    if (!user) return

    const supabase = createClient()
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'open')
      .order('trade_date', { ascending: false })

    if (error) {
      console.error('Error fetching open trades:', error)
    } else {
      setOpenTrades(data || [])
    }
  }

  useEffect(() => {
    fetchOpenTrades()
  }, [user])

  const selectedTrade = openTrades.find(trade => trade.id === selectedTradeId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !selectedTrade) return

    setLoading(true)
    const supabase = createClient()

    try {
      const sellPrice = parseDecimal(formData.sell_price)
      
      if (sellPrice <= 0) {
        alert('Please enter a valid sell price')
        return
      }

      const currentValue = multiplyDecimals(selectedTrade.quantity, sellPrice)
      const profitLoss = subtractDecimals(currentValue, selectedTrade.usdt_amount)

      const { error } = await supabase
        .from('trades')
        .update({
          status: 'closed',
          sell_price: roundToDecimals(sellPrice, 2),
          profit_loss: roundToDecimals(profitLoss, 2),
          close_date: formData.close_date,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedTradeId)

      if (error) throw error

      // Reset form
      setSelectedTradeId('')
      setFormData({
        sell_price: '',
        close_date: new Date().toISOString().split('T')[0]
      })

      // Refresh the open trades list
      await fetchOpenTrades()
      
      onTradeClosed()
    } catch (error) {
      console.error('Error closing trade:', error)
      alert('Error closing trade. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const profitLoss = selectedTrade && formData.sell_price && !isNaN(parseFloat(formData.sell_price))
    ? subtractDecimals(multiplyDecimals(selectedTrade.quantity, parseFloat(formData.sell_price)), selectedTrade.usdt_amount)
    : 0

  return (
    <Card className="bg-white shadow-lg border-0 h-fit">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-t-lg pb-4">
        <CardTitle className="flex items-center gap-3 text-slate-900 text-lg">
          <div className="p-2 bg-orange-100 rounded-lg">
            <X className="h-5 w-5 text-orange-600" />
          </div>
          Close Trade
        </CardTitle>
        <CardDescription className="text-slate-700 mt-2">
          Close an open trade by providing the sell price
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="trade_id">Select Trade to Close</Label>
            <Select value={selectedTradeId} onValueChange={setSelectedTradeId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a trade to close" />
              </SelectTrigger>
              <SelectContent>
                {openTrades.map((trade) => (
                  <SelectItem key={trade.id} value={trade.id}>
                    {trade.symbol} - {trade.quantity.toFixed(8)} @ ${trade.buy_price.toLocaleString()} 
                    (${trade.usdt_amount.toLocaleString()} USDT)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedTrade && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <h4 className="font-medium">Trade Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Symbol:</span> {selectedTrade.symbol}
                </div>
                <div>
                  <span className="text-gray-600">Quantity:</span> {selectedTrade.quantity.toFixed(8)}
                </div>
                <div>
                  <span className="text-gray-600">Buy Price:</span> ${selectedTrade.buy_price.toLocaleString()}
                </div>
                <div>
                  <span className="text-gray-600">Invested:</span> ${selectedTrade.usdt_amount.toLocaleString()} USDT
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sell_price">Sell Price (USDT)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="sell_price"
                  type="number"
                  step="0.01"
                  value={formData.sell_price}
                  onChange={(e) => setFormData({ ...formData, sell_price: e.target.value })}
                  placeholder="55000"
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="close_date">Close Date</Label>
              <Input
                id="close_date"
                type="date"
                value={formData.close_date}
                onChange={(e) => setFormData({ ...formData, close_date: e.target.value })}
                required
              />
            </div>
          </div>

          {selectedTrade && formData.sell_price && !isNaN(parseFloat(formData.sell_price)) && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Trade Summary</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Current Value:</span>
                  <span>${(selectedTrade.quantity * parseFloat(formData.sell_price)).toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between">
                  <span>Invested Amount:</span>
                  <span>${selectedTrade.usdt_amount.toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Profit/Loss:</span>
                  <span className={profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {profitLoss >= 0 ? '+' : ''}${profitLoss.toLocaleString()} USDT
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Return:</span>
                  <span className={profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {((profitLoss / selectedTrade.usdt_amount) * 100).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full bg-orange-600 hover:bg-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-200" 
            disabled={loading || !selectedTradeId}
          >
            {loading ? 'Closing Trade...' : 'Close Trade'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
