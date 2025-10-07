'use client'

import { PortfolioSummary } from '@/components/portfolio/PortfolioSummary'
import { TrendingUp, DollarSign, BarChart3, Target } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface OverviewPageProps {
  refreshKey: number
}

export function OverviewPage({ refreshKey }: OverviewPageProps) {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-md">
          <BarChart3 className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xl font-bold text-gray-900">Portfolio Overview</p>
          <p className="text-xs text-gray-600">Your investment performance at a glance</p>
        </div>
      </div>

      {/* Portfolio Summary */}
      <PortfolioSummary key={`portfolio-${refreshKey}`} />
    </div>
  )
}
