'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, DollarSign, Coins, RefreshCw } from 'lucide-react'

interface PortfolioItem {
  id: string
  symbol: string
  total_quantity: number
  average_buy_price: number
  total_invested: number
  current_price?: number
  current_value?: number
  unrealized_pnl?: number
}

interface CryptoPrice {
  symbol: string
  price: number
  change_24h: number
  market_cap: number
  volume_24h: number
}

export function PortfolioOverview() {
  const { user } = useAuth()
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [loading, setLoading] = useState(true)
  const [priceLoading, setPriceLoading] = useState(false)
  const [totalInvested, setTotalInvested] = useState(0)
  const [totalValue, setTotalValue] = useState(0)
  const [totalPnL, setTotalPnL] = useState(0)

  const fetchCryptoPrices = async (symbols: string[]) => {
    if (symbols.length === 0) return []

    try {
      const response = await fetch(`/api/crypto-prices?symbols=${symbols.join(',')}`)
      if (!response.ok) throw new Error('Failed to fetch prices')
      const data = await response.json()
      return data.prices || []
    } catch (error) {
      console.error('Error fetching crypto prices:', error)
      return []
    }
  }

  const updatePortfolioWithPrices = async (portfolioData: PortfolioItem[]) => {
    if (portfolioData.length === 0) return portfolioData

    setPriceLoading(true)
    const symbols = portfolioData.map(item => item.symbol)
    const prices = await fetchCryptoPrices(symbols)

    const updatedPortfolio = portfolioData.map(item => {
      const priceData = prices.find((p: any) => p.symbol === item.symbol)
      if (priceData) {
        const currentValue = item.total_quantity * priceData.price
        const unrealizedPnl = currentValue - item.total_invested
        return {
          ...item,
          current_price: priceData.price,
          current_value: currentValue,
          unrealized_pnl: unrealizedPnl || 0
        }
      }
      return {
        ...item,
        unrealized_pnl: item.unrealized_pnl || 0
      }
    })

    setPriceLoading(false)
    return updatedPortfolio
  }

  const fetchPortfolio = async () => {
    if (!user) return

    const supabase = createClient()
    const { data, error } = await supabase
      .from('portfolio')
      .select('*')
      .eq('user_id', user.id)

    if (error) {
      console.error('Error fetching portfolio:', error)
    } else {
      const portfolioData = data || []
      setPortfolio(portfolioData)
      
      // Update with current prices
      const updatedPortfolio = await updatePortfolioWithPrices(portfolioData)
      setPortfolio(updatedPortfolio)
      
      // Calculate totals
      const invested = updatedPortfolio.reduce((sum, item) => sum + item.total_invested, 0)
      const value = updatedPortfolio.reduce((sum, item) => sum + (item.current_value || 0), 0)
      const pnl = value - invested
      
      setTotalInvested(invested)
      setTotalValue(value)
      setTotalPnL(pnl)
    }
    setLoading(false)
  }

  const refreshPrices = async () => {
    if (portfolio.length === 0) return
    
    const updatedPortfolio = await updatePortfolioWithPrices(portfolio)
    setPortfolio(updatedPortfolio)
    
    // Recalculate totals
    const invested = updatedPortfolio.reduce((sum, item) => sum + item.total_invested, 0)
    const value = updatedPortfolio.reduce((sum, item) => sum + (item.current_value || 0), 0)
    const pnl = value - invested
    
    setTotalInvested(invested)
    setTotalValue(value)
    setTotalPnL(pnl)
  }

  useEffect(() => {
    fetchPortfolio()
  }, [user])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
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
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalInvested.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Value</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unrealized P&L</CardTitle>
            {totalPnL >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${totalPnL.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalInvested > 0 ? `${((totalPnL / totalInvested) * 100).toFixed(2)}%` : '0%'} return
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Holdings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Portfolio Holdings</CardTitle>
              <CardDescription>Your current cryptocurrency positions</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshPrices}
              disabled={priceLoading || portfolio.length === 0}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${priceLoading ? 'animate-spin' : ''}`} />
              {priceLoading ? 'Updating...' : 'Refresh Prices'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {portfolio.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No holdings found. Add some trades to build your portfolio!
            </div>
          ) : (
            <div className="space-y-4">
              {portfolio.filter(item => item && item.id).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="font-medium text-lg">{item.symbol}</div>
                    <div className="text-sm text-gray-500">
                      {item.total_quantity.toFixed(8)} units
                    </div>
                    {item.current_price && (
                      <div className="text-sm text-gray-500">
                        @ ${item.current_price.toLocaleString()}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      ${(item.current_value || 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      Avg: ${item.average_buy_price.toLocaleString()}
                    </div>
                    {item.unrealized_pnl !== undefined && item.unrealized_pnl !== null && (
                      <div className={`text-sm font-medium ${item.unrealized_pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {item.unrealized_pnl >= 0 ? '+' : ''}${item.unrealized_pnl.toLocaleString()}
                        {item.total_invested > 0 && (
                          <span className="ml-1">
                            ({((item.unrealized_pnl / item.total_invested) * 100).toFixed(2)}%)
                          </span>
                        )}
                      </div>
                    )}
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
