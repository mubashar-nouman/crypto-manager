'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { format } from 'date-fns'
import { TrendingUp, Edit, Trash2 } from 'lucide-react'
import { cleanDecimal } from '@/lib/math-utils'
import { Button } from '@/components/ui/button'
import { UpdateTradeForm } from './UpdateTradeForm'

interface Trade {
  id: string
  symbol: string
  status: 'open' | 'closed'
  quantity: number
  buy_price: number
  sell_price?: number
  usdt_amount: number
  profit_loss?: number
  trade_date: string
  close_date?: string
  notes?: string
  created_at: string
}

export function TradesTable() {
  const { user } = useAuth()
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null)
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [tradeToDelete, setTradeToDelete] = useState<string | null>(null)

  const fetchTrades = async () => {
    if (!user) return

    const supabase = createClient()
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .order('trade_date', { ascending: false })

    if (error) {
      console.error('Error fetching trades:', error)
    } else {
      // Clean and normalize all trade data
      const cleanedTrades = (data || []).map((trade: any) => ({
        ...trade,
        usdt_amount: cleanDecimal(trade.usdt_amount, 2),
        buy_price: cleanDecimal(trade.buy_price, 2),
        sell_price: trade.sell_price ? cleanDecimal(trade.sell_price, 2) : undefined,
        profit_loss: trade.profit_loss ? cleanDecimal(trade.profit_loss, 2) : undefined,
        quantity: cleanDecimal(trade.quantity, 8)
      }))
      setTrades(cleanedTrades)
    }
    setLoading(false)
  }

  const handleEditTrade = (trade: Trade) => {
    setEditingTrade(trade)
    setIsUpdateDialogOpen(true)
  }

  const handleDeleteTrade = (tradeId: string) => {
    setTradeToDelete(tradeId)
    setIsDeleteDialogOpen(true)
  }

  const confirmDeleteTrade = async () => {
    if (!tradeToDelete || !user) return

    const supabase = createClient()
    const { error } = await supabase
      .from('trades')
      .delete()
      .eq('id', tradeToDelete)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting trade:', error)
      alert('Error deleting trade. Please try again.')
    } else {
      // Refresh the trades list
      await fetchTrades()
      setIsDeleteDialogOpen(false)
      setTradeToDelete(null)
    }
  }

  const handleTradeUpdated = async () => {
    await fetchTrades()
    setIsUpdateDialogOpen(false)
    setEditingTrade(null)
  }

  useEffect(() => {
    fetchTrades()
  }, [user])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Trades</CardTitle>
          <CardDescription>Loading your trade history...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white shadow-lg border-0">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-t-lg pb-4">
        <CardTitle className="flex items-center gap-3 text-slate-900 text-lg">
          <div className="p-2 bg-slate-200 rounded-lg">
            <TrendingUp className="h-5 w-5 text-slate-700" />
          </div>
          Recent Trades
        </CardTitle>
        <CardDescription className="text-slate-700 mt-2">Your latest cryptocurrency transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No trades found. Add your first trade to get started!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold text-slate-700">Date</TableHead>
                  <TableHead className="font-semibold text-slate-700">Symbol</TableHead>
                  <TableHead className="font-semibold text-slate-700">Status</TableHead>
                  <TableHead className="font-semibold text-slate-700">Quantity</TableHead>
                  <TableHead className="font-semibold text-slate-700">Buy Price</TableHead>
                  <TableHead className="font-semibold text-slate-700">Sell Price</TableHead>
                  <TableHead className="font-semibold text-slate-700">Invested (USDT)</TableHead>
                  <TableHead className="font-semibold text-slate-700">P&L</TableHead>
                  <TableHead className="font-semibold text-slate-700">Notes</TableHead>
                  <TableHead className="font-semibold text-slate-700">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((trade) => (
                  <TableRow key={trade.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell>
                      {format(new Date(trade.trade_date), 'MMM dd, yyyy')}
                      {trade.close_date && (
                        <div className="text-xs text-gray-500">
                          Closed: {format(new Date(trade.close_date), 'MMM dd, yyyy')}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{trade.symbol}</TableCell>
                    <TableCell>
                      <Badge variant={trade.status === 'open' ? 'default' : 'secondary'}>
                        {trade.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>{trade.quantity.toFixed(8)}</TableCell>
                    <TableCell>${trade.buy_price.toLocaleString()}</TableCell>
                    <TableCell>
                      {trade.sell_price && trade.sell_price !== null ? `$${trade.sell_price.toLocaleString()}` : '-'}
                    </TableCell>
                    <TableCell>${trade.usdt_amount.toLocaleString()}</TableCell>
                    <TableCell>
                      {trade.profit_loss !== undefined && trade.profit_loss !== null ? (
                        <span className={trade.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {trade.profit_loss >= 0 ? '+' : ''}${trade.profit_loss.toLocaleString()}
                        </span>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {trade.notes || '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditTrade(trade)}
                          className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-300"
                        >
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTrade(trade.id)}
                          className="h-8 w-8 p-0 hover:bg-red-50 hover:border-red-300"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Update Trade Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Update Trade</DialogTitle>
            <DialogDescription>
              Update the details of your trade. Changes will be saved immediately.
            </DialogDescription>
          </DialogHeader>
          {editingTrade && (
            <UpdateTradeForm
              trade={editingTrade}
              onTradeUpdated={handleTradeUpdated}
              onCancel={() => {
                setIsUpdateDialogOpen(false)
                setEditingTrade(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Trade</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this trade? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-4">
            <Button
              variant="destructive"
              onClick={confirmDeleteTrade}
              className="flex-1"
            >
              Delete Trade
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setTradeToDelete(null)
              }}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
