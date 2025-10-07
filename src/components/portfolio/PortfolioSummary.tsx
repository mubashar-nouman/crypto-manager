'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DollarSign, TrendingUp, TrendingDown, PieChart, RefreshCw } from 'lucide-react'
import { addDecimals, subtractDecimals, multiplyDecimals, roundToDecimals, cleanDecimal } from '@/lib/math-utils'

interface Deposit {
  amount: number
}

interface Trade {
  usdt_amount: number
  profit_loss?: number
  status: 'open' | 'closed'
}

interface PortfolioItem {
  symbol: string
  quantity: number
  current_price?: number
  current_value?: number
}

export function PortfolioSummary() {
  const { user } = useAuth()
  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [trades, setTrades] = useState<Trade[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [priceLoading, setPriceLoading] = useState(false)

  const fetchData = async () => {
    if (!user) return

    const supabase = createClient()

    try {
      // Fetch deposits
      const { data: depositsData } = await supabase
        .from('deposits')
        .select('amount')
        .eq('user_id', user.id)

      // Fetch trades
      const { data: tradesData } = await supabase
        .from('trades')
        .select('usdt_amount, profit_loss, status')
        .eq('user_id', user.id)

      // Fetch portfolio
      const { data: portfolioData } = await supabase
        .from('portfolio')
        .select('symbol, quantity, current_price, current_value')
        .eq('user_id', user.id)

      // Clean and normalize all data
      const cleanedDeposits = (depositsData || []).map((deposit: any) => ({
        ...deposit,
        amount: cleanDecimal(deposit.amount, 2)
      }))
      
      const cleanedTrades = (tradesData || []).map((trade: any) => ({
        ...trade,
        usdt_amount: cleanDecimal(trade.usdt_amount, 2),
        buy_price: cleanDecimal(trade.buy_price, 2),
        sell_price: trade.sell_price ? cleanDecimal(trade.sell_price, 2) : undefined,
        profit_loss: trade.profit_loss ? cleanDecimal(trade.profit_loss, 2) : undefined,
        quantity: cleanDecimal(trade.quantity, 8)
      }))
      
      const cleanedPortfolio = (portfolioData || []).map((item: any) => ({
        ...item,
        quantity: cleanDecimal(item.quantity, 8),
        current_price: item.current_price ? cleanDecimal(item.current_price, 2) : undefined,
        current_value: item.current_value ? cleanDecimal(item.current_value, 2) : undefined
      }))
      
      setDeposits(cleanedDeposits)
      setTrades(cleanedTrades)
      setPortfolio(cleanedPortfolio)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [user])

  const totalDeposits = deposits.reduce((sum, deposit) => addDecimals(sum, deposit.amount), 0)
  const totalInvested = trades.reduce((sum, trade) => addDecimals(sum, trade.usdt_amount), 0)
  const totalProfitLoss = trades
    .filter(trade => trade.status === 'closed' && trade.profit_loss !== undefined && trade.profit_loss !== null)
    .reduce((sum, trade) => addDecimals(sum, trade.profit_loss || 0), 0)
  
  // Calculate remaining USDT: deposits - open trades + profit/loss from closed trades
  const openTradesValue = trades
    .filter(trade => trade.status === 'open')
    .reduce((sum, trade) => addDecimals(sum, trade.usdt_amount), 0)
  
  const closedTradesValue = trades
    .filter(trade => trade.status === 'closed')
    .reduce((sum, trade) => addDecimals(sum, addDecimals(trade.usdt_amount, trade.profit_loss || 0)), 0)
  
  // Correct calculation: deposits - open trades + profit/loss from closed trades
  const remainingUSDT = subtractDecimals(addDecimals(totalDeposits, totalProfitLoss), openTradesValue)
  
  const totalValue = portfolio.reduce((sum, item) => addDecimals(sum, item.current_value || 0), 0)
  // Overall P&L = Remaining USDT - Total Deposited (shows actual trading profit/loss)
  const overallPnL = subtractDecimals(remainingUSDT, totalDeposits)

  const assetAllocation = portfolio.map(item => ({
    symbol: item.symbol,
    value: item.current_value || 0,
    percentage: openTradesValue > 0 ? ((item.current_value || 0) / openTradesValue) * 100 : 0
  })).sort((a, b) => b.value - a.value)

  const refreshPrices = async () => {
    if (portfolio.length === 0) return
    
    setPriceLoading(true)
    try {
      const symbols = portfolio.map(item => item.symbol)
      const response = await fetch(`/api/crypto-prices?symbols=${symbols.join(',')}`)
      if (!response.ok) throw new Error('Failed to fetch prices')
      const data = await response.json()
      const prices = data.prices || []

      const updatedPortfolio = portfolio.map(item => {
        const priceData = prices.find((p: any) => p.symbol === item.symbol)
        if (priceData) {
          const currentValue = multiplyDecimals(item.quantity, priceData.price)
          return {
            ...item,
            current_price: roundToDecimals(priceData.price, 2),
            current_value: roundToDecimals(currentValue, 2)
          }
        }
        return item
      })

      setPortfolio(updatedPortfolio)
    } catch (error) {
      console.error('Error refreshing prices:', error)
    } finally {
      setPriceLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="animate-pulse bg-gray-200 h-6 rounded"></CardTitle>
            </CardHeader>
            <CardContent>
              <div className="animate-pulse bg-gray-200 h-8 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-10">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Total Deposited</CardTitle>
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">${totalDeposits.toLocaleString()} USDT</div>
            <p className="text-xs text-green-700 mt-1">
              {deposits.length} deposit{deposits.length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Open Trades</CardTitle>
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">${openTradesValue.toLocaleString()} USDT</div>
            <p className="text-xs text-blue-700 mt-1">
              {trades.filter(trade => trade.status === 'open').length} open trade{trades.filter(trade => trade.status === 'open').length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-violet-100 border-purple-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Remaining USDT</CardTitle>
            <div className="p-2 bg-purple-100 rounded-lg">
              <DollarSign className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">${remainingUSDT.toLocaleString()} USDT</div>
            <p className="text-xs text-purple-700 mt-1">
              Available for trading
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-50 to-amber-100 border-orange-200 hover:shadow-lg transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800">Closed Trades Value</CardTitle>
            <div className="p-2 bg-orange-100 rounded-lg">
              <DollarSign className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">${closedTradesValue.toLocaleString()} USDT</div>
            <p className="text-xs text-orange-700 mt-1">
              {trades.filter(trade => trade.status === 'closed').length} closed trade{trades.filter(trade => trade.status === 'closed').length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
        
        <Card className={`bg-gradient-to-br ${overallPnL >= 0 ? 'from-green-50 to-emerald-100 border-green-200' : 'from-red-50 to-rose-100 border-red-200'} hover:shadow-lg transition-all duration-200`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium ${overallPnL >= 0 ? 'text-green-800' : 'text-red-800'}`}>Overall P&L</CardTitle>
            <div className={`p-2 rounded-lg ${overallPnL >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              {overallPnL >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overallPnL >= 0 ? 'text-green-900' : 'text-red-900'}`}>
              {overallPnL >= 0 ? '+' : ''}${overallPnL.toLocaleString()} USDT
            </div>
            <p className={`text-xs mt-1 ${overallPnL >= 0 ? 'text-green-700' : 'text-red-700'}`}>
              {totalDeposits > 0 ? `${((overallPnL / totalDeposits) * 100).toFixed(2)}%` : '0%'} return
            </p>
          </CardContent>
        </Card>
      </div>


      {/* Asset Allocation */}
      <Card className="bg-white shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-indigo-900">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <PieChart className="h-5 w-5 text-indigo-600" />
                </div>
                Asset Allocation
              </CardTitle>
              <CardDescription className="text-indigo-700">Percentage of invested USDT allocated to each asset</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshPrices}
              disabled={priceLoading || portfolio.length === 0}
              className="bg-white hover:bg-indigo-50 border-indigo-200 text-indigo-700 hover:text-indigo-800"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${priceLoading ? 'animate-spin' : ''}`} />
              {priceLoading ? 'Updating...' : 'Refresh Prices'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {assetAllocation.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No assets in portfolio. Add some trades to see allocation!
            </div>
          ) : (
            <div className="space-y-4">
              {assetAllocation.map((asset) => (
                <div key={asset.symbol} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{asset.symbol}</span>
                    <div className="text-right">
                      <div className="font-medium">${asset.value.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">{asset.percentage.toFixed(1)}%</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(asset.percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
