'use client'

import { TradesTable } from '@/components/trades/TradesTable'
import { DepositsOverview } from '@/components/deposits/DepositsOverview'
import { History, TrendingUp, DollarSign, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface HistoryPageProps {
  refreshKey: number
}

export function HistoryPage({ refreshKey }: HistoryPageProps) {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg shadow-md">
          <History className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900">Transaction History</p>
          <p className="text-xs text-gray-600">Complete record of all your portfolio activities</p>
        </div>
      </div>

      {/* Trade History */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </div>
          <div>
            <h2 className="text-sm font-medium text-gray-900">Trade History</h2>
            <p className="text-xs text-gray-600">All your trading activities and performance</p>
          </div>
        </div>
        <TradesTable key={`trades-${refreshKey}`} />
      </div>

      {/* Deposit History */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <DollarSign className="h-4 w-4 text-green-600" />
          </div>
          <div>
            <h2 className="text-sm font-medium text-gray-900">Deposit History</h2>
            <p className="text-xs text-gray-600">All your deposit transactions</p>
          </div>
        </div>
        <DepositsOverview key={`deposits-${refreshKey}`} />
      </div>

    </div>
  )
}
