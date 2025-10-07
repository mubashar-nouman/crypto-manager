'use client'

import { DepositForm } from '@/components/deposits/DepositForm'
import { DepositsOverview } from '@/components/deposits/DepositsOverview'
import { DollarSign, Wallet, TrendingUp, Target } from 'lucide-react'

interface InvestmentPageProps {
  refreshKey: number
  onDataChanged: () => void
}

export function InvestmentPage({ refreshKey, onDataChanged }: InvestmentPageProps) {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg shadow-md">
          <Wallet className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900">Investment Management</p>
          <p className="text-xs text-gray-600">Manage your deposits and portfolio allocation</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Add Deposit Form */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-900">Add Deposit</h2>
              <p className="text-xs text-gray-600">Add funds to your portfolio</p>
            </div>
          </div>
          <DepositForm onDepositAdded={onDataChanged} />
        </div>

        {/* Deposits Overview */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Wallet className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-900">Deposit History</h2>
              <p className="text-xs text-gray-600">View your deposit transactions</p>
            </div>
          </div>
          <DepositsOverview key={`deposits-${refreshKey}`} />
        </div>
      </div>

    </div>
  )
}
