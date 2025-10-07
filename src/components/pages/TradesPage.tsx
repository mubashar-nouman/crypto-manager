'use client'

import { TradeForm } from '@/components/trades/TradeForm'
import { CloseTradeForm } from '@/components/trades/CloseTradeForm'
import { TradesTable } from '@/components/trades/TradesTable'
import { TrendingUp, TrendingDown, History, BarChart3 } from 'lucide-react'

interface TradesPageProps {
  refreshKey: number
  onDataChanged: () => void
}

export function TradesPage({ refreshKey, onDataChanged }: TradesPageProps) {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg shadow-md">
          <TrendingUp className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900">Trading Center</p>
          <p className="text-xs text-gray-600">Open and close cryptocurrency trades</p>
        </div>
      </div>

      {/* Trading Forms */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Open Trade Form */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-900">Open Trade</h2>
              <p className="text-xs text-gray-600">Start a new cryptocurrency position</p>
            </div>
          </div>
          <TradeForm onTradeAdded={onDataChanged} />
        </div>

        {/* Close Trade Form */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <TrendingDown className="h-4 w-4 text-red-600" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-900">Close Trade</h2>
              <p className="text-xs text-gray-600">Close an existing position</p>
            </div>
          </div>
          <CloseTradeForm onTradeClosed={onDataChanged} />
        </div>
      </div>

      {/* Trade History */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <History className="h-4 w-4 text-orange-600" />
          </div>
          <div>
            <h2 className="text-sm font-medium text-gray-900">Trade History</h2>
            <p className="text-xs text-gray-600">Complete record of your trading activity</p>
          </div>
        </div>
        <TradesTable key={`trades-${refreshKey}`} />
      </div>

    </div>
  )
}
