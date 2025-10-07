'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DollarSign, Edit, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { cleanDecimal, addDecimals } from '@/lib/math-utils'
import { UpdateDepositForm } from './UpdateDepositForm'

interface Deposit {
  id: string
  amount: number
  deposit_date: string
  notes?: string
  created_at: string
}

export function DepositsOverview() {
  const { user } = useAuth()
  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [loading, setLoading] = useState(true)
  const [totalDeposits, setTotalDeposits] = useState(0)
  const [editingDeposit, setEditingDeposit] = useState<Deposit | null>(null)
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [depositToDelete, setDepositToDelete] = useState<string | null>(null)

  const fetchDeposits = async () => {
    if (!user) return

    const supabase = createClient()
    const { data, error } = await supabase
      .from('deposits')
      .select('*')
      .eq('user_id', user.id)
      .order('deposit_date', { ascending: false })

    if (error) {
      console.error('Error fetching deposits:', error)
    } else {
      // Clean and normalize all deposit amounts
      const cleanedDeposits = data?.map(deposit => ({
        ...deposit,
        amount: cleanDecimal(deposit.amount, 2)
      })) || []
      
      const total = cleanedDeposits.reduce((sum, deposit) => addDecimals(sum, deposit.amount), 0)
      setTotalDeposits(total)
      setDeposits(cleanedDeposits)
    }
    setLoading(false)
  }

  const handleEditDeposit = (deposit: Deposit) => {
    setEditingDeposit(deposit)
    setIsUpdateDialogOpen(true)
  }

  const handleDeleteDeposit = (depositId: string) => {
    setDepositToDelete(depositId)
    setIsDeleteDialogOpen(true)
  }

  const confirmDeleteDeposit = async () => {
    if (!depositToDelete || !user) return

    const supabase = createClient()
    const { error } = await supabase
      .from('deposits')
      .delete()
      .eq('id', depositToDelete)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting deposit:', error)
      alert('Error deleting deposit. Please try again.')
    } else {
      // Refresh the deposits list
      await fetchDeposits()
      setIsDeleteDialogOpen(false)
      setDepositToDelete(null)
    }
  }

  const handleDepositUpdated = async () => {
    await fetchDeposits()
    setIsUpdateDialogOpen(false)
    setEditingDeposit(null)
  }

  useEffect(() => {
    fetchDeposits()
  }, [user])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>USDT Deposits</CardTitle>
          <CardDescription>Loading your deposit history...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      {/* Summary Card */}
      <Card className="bg-white shadow-lg border-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-medium text-slate-800">Total Deposited</CardTitle>
          <div className="p-3 bg-green-100 rounded-lg">
            <DollarSign className="h-5 w-5 text-green-600" />
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="text-3xl font-bold text-slate-900 mb-2">${totalDeposits.toLocaleString()} USDT</div>
          <p className="text-sm text-slate-600">
            {deposits.length} deposit{deposits.length !== 1 ? 's' : ''} recorded
          </p>
        </CardContent>
      </Card>

      {/* Deposits Table */}
      <Card className="bg-white shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-t-lg">
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <div className="p-2 bg-slate-200 rounded-lg">
              <DollarSign className="h-5 w-5 text-slate-700" />
            </div>
            Deposit History
          </CardTitle>
          <CardDescription className="text-slate-700">Your USDT deposit transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {deposits.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No deposits found. Add your first USDT deposit to get started!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="font-semibold text-slate-700">Date</TableHead>
                    <TableHead className="font-semibold text-slate-700">Amount (USDT)</TableHead>
                    <TableHead className="font-semibold text-slate-700">Notes</TableHead>
                    <TableHead className="font-semibold text-slate-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deposits.map((deposit) => (
                    <TableRow key={deposit.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell>
                        {format(new Date(deposit.deposit_date), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell className="font-medium">
                        ${deposit.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {deposit.notes || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditDeposit(deposit)}
                            className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-300"
                          >
                            <Edit className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteDeposit(deposit.id)}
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
      </Card>

      {/* Update Deposit Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Update Deposit</DialogTitle>
            <DialogDescription>
              Update the details of your deposit. Changes will be saved immediately.
            </DialogDescription>
          </DialogHeader>
          {editingDeposit && (
            <UpdateDepositForm
              deposit={editingDeposit}
              onDepositUpdated={handleDepositUpdated}
              onCancel={() => {
                setIsUpdateDialogOpen(false)
                setEditingDeposit(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Deposit</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this deposit? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-4">
            <Button
              variant="destructive"
              onClick={confirmDeleteDeposit}
              className="flex-1"
            >
              Delete Deposit
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false)
                setDepositToDelete(null)
              }}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
