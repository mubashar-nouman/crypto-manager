'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Sidebar } from '@/components/layout/Sidebar'
import { OverviewPage } from '@/components/pages/OverviewPage'
import { InvestmentPage } from '@/components/pages/InvestmentPage'
import { TradesPage } from '@/components/pages/TradesPage'
import { HistoryPage } from '@/components/pages/HistoryPage'
import ClearDataModal from '@/components/admin/ClearDataModal'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2, Settings, ArrowUpRight, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const [refreshKey, setRefreshKey] = useState(0)
  const [isClearDataModalOpen, setIsClearDataModalOpen] = useState(false)
  const [activePage, setActivePage] = useState('overview')

  const handleDataChanged = () => {
    setRefreshKey(prev => prev + 1)
  }

  const handleDataCleared = () => {
    // Refresh all data after clearing
    setRefreshKey(prev => prev + 1)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-blue-600 animate-pulse" />
            </div>
          </div>
          <p className="mt-6 text-gray-600 font-medium">Loading your portfolio...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="h-10 w-10 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Required</h1>
          <p className="text-gray-600 text-lg">Please sign in to access your portfolio dashboard.</p>
        </div>
      </div>
    )
  }

  const renderActivePage = () => {
    switch (activePage) {
      case 'overview':
        return <OverviewPage refreshKey={refreshKey} />
      case 'investment':
        return <InvestmentPage refreshKey={refreshKey} onDataChanged={handleDataChanged} />
      case 'trades':
        return <TradesPage refreshKey={refreshKey} onDataChanged={handleDataChanged} />
      case 'history':
        return <HistoryPage refreshKey={refreshKey} />
      default:
        return <OverviewPage refreshKey={refreshKey} />
    }
  }

  return (
    <div className="h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex overflow-hidden">
      {/* Sidebar - Fixed */}
      <div className="flex-shrink-0">
        <Sidebar activePage={activePage} onPageChange={setActivePage} />
      </div>
      
      {/* Main Content - Scrollable */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar - Fixed */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-gray-900 capitalize">
                {activePage === 'overview' ? 'Portfolio Overview' : 
                 activePage === 'investment' ? 'Investment Management' :
                 activePage === 'trades' ? 'Trading Center' :
                 activePage === 'history' ? 'Transaction History' : 'Dashboard'}
              </p>
              <p className="text-xs text-gray-600">
                {activePage === 'overview' ? 'Your investment performance at a glance' :
                 activePage === 'investment' ? 'Manage your deposits and portfolio allocation' :
                 activePage === 'trades' ? 'Open and close cryptocurrency trades' :
                 activePage === 'history' ? 'Complete record of all your portfolio activities' : ''}
              </p>
            </div>
            
            {/* Admin Actions */}
            <div className="flex items-center gap-4">
              <Button
                variant="destructive"
                onClick={() => setIsClearDataModalOpen(true)}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Data
                <ArrowUpRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Page Content - Scrollable */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderActivePage()}
        </main>
      </div>

      {/* Clear Data Modal */}
      <ClearDataModal
        isOpen={isClearDataModalOpen}
        onClose={() => setIsClearDataModalOpen(false)}
        onDataCleared={handleDataCleared}
      />
    </div>
  )
}
