'use client'

import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ExpensesIncomePage() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [styles, setStyles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)

  // Expense form state
  const [expCategory, setExpCategory] = useState('Fabric & Trims')
  const [expAmount, setExpAmount] = useState(5000)
  const [expDescription, setExpDescription] = useState('')
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0])
  const [expStyleId, setExpStyleId] = useState('')

  // Payment form state
  const [payCustomerId, setPayCustomerId] = useState('')
  const [payAmount, setPayAmount] = useState(10000)
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0])
  const [payRef, setPayRef] = useState('')
  const [payMode, setPayMode] = useState('Bank Transfer')

  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [expRes, payRes, custRes, stylesRes] = await Promise.all([
        supabase.from('expenses').select('*').order('date', { ascending: false }),
        supabase.from('payments').select('*, customers(name)').order('date', { ascending: false }),
        supabase.from('customers').select('*'),
        supabase.from('styles').select('*, customers(name)'),
      ])

      if (expRes.data) setExpenses(expRes.data)
      if (payRes.data) setPayments(payRes.data)
      if (custRes.data) setCustomers(custRes.data)
      if (stylesRes.data) setStyles(stylesRes.data)
    } catch (err) {
      console.error('Error fetching accounts data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        alert('Please sign in first.')
        return
      }

      const { error } = await supabase.from('expenses').insert({
        user_id: user.id,
        category: expCategory,
        amount: Number(expAmount),
        description: expDescription,
        date: expDate,
        style_id: expStyleId || null,
      })

      if (error) {
        alert('Error adding expense: ' + error.message)
      } else {
        setIsExpenseModalOpen(false)
        setExpDescription('')
        fetchData()
      }
    } catch (err: any) {
      alert('Error: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        alert('Please sign in first.')
        return
      }

      const { error } = await supabase.from('payments').insert({
        user_id: user.id,
        customer_id: payCustomerId,
        amount: Number(payAmount),
        date: payDate,
        reference: payRef,
        payment_mode: payMode,
      })

      if (error) {
        alert('Error recording payment: ' + error.message)
      } else {
        setIsPaymentModalOpen(false)
        setPayRef('')
        fetchData()
      }
    } catch (err: any) {
      alert('Error: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Calculate financials
  const totalRevenue = styles.reduce((acc, s) => acc + Number(s.order_value || 0), 0)
  const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
  const totalPaymentsReceived = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0)
  const outstandingBalance = Math.max(0, totalRevenue - totalPaymentsReceived)
  const totalProfit = totalRevenue - totalExpenses
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0.0'
  const totalProductionQty = styles.reduce((acc, s) => acc + (s.order_qty || 0), 0)

  // Expense categories aggregate
  const categories = ['Fabric & Trims', 'Cutting', 'Stitching', 'Finishing', 'Transportation', 'Other Expenses']
  const categoryTotals = categories.map(cat => {
    const catExps = expenses.filter(e => e.category === cat)
    const total = catExps.reduce((sum, e) => sum + Number(e.amount || 0), 0)
    const lastExp = catExps[0]
    return {
      category: cat,
      total,
      lastEntry: lastExp ? `${lastExp.date} · ${lastExp.description || cat}` : 'No recent entry',
    }
  })

  // Customer balances aggregate
  const customerSummary = customers.map(cust => {
    const custStyles = styles.filter(s => s.customer_id === cust.id)
    const billed = custStyles.reduce((sum, s) => sum + Number(s.order_value || 0), 0)
    const custPayments = payments.filter(p => p.customer_id === cust.id)
    const paid = custPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0)
    const balance = Math.max(0, billed - paid)
    const styleNos = custStyles.map(s => s.style_no).join(', ')
    return {
      id: cust.id,
      name: cust.name,
      styleNos: styleNos || 'No active orders',
      billed,
      paid,
      balance,
    }
  })

  const formatINR = (amount: number) => {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Expenses & Income</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Factory expenses by category and customer payments with outstanding balances.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setIsExpenseModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>Add Expense</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPaymentModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">payments</span>
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-light-on-surface-variant font-body">Loading accounts data...</div>
      ) : (
        <>
          {/* Top Financial Totals */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Revenue</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {formatINR(totalRevenue)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Total billed across orders</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Expenses</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {formatINR(totalExpenses)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Materials, labor & transport</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Net Profit</span>
              <p className={`font-display text-display-lg-mobile lg:text-display-lg tabular-nums ${totalProfit >= 0 ? 'text-success' : 'text-light-error'}`}>
                {formatINR(totalProfit)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">{profitMargin}% operating margin</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Payments Received</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-success tabular-nums">
                {formatINR(totalPaymentsReceived)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Cleared in bank & cash</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Outstanding Balance</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-warning tabular-nums">
                {formatINR(outstandingBalance)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Due from customers</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Production</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {totalProductionQty.toLocaleString('en-IN')} pcs
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Across active orders</span>
            </article>
          </section>

          {/* Two-Column Ledger */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Factory Expenses Breakdown */}
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Factory Expenses by Category</h2>
              <div className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Category</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Last Entry</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {categoryTotals.map((item) => (
                      <tr key={item.category} className="hover:bg-light-surface-container-low transition-colors">
                        <td className="px-4 py-3.5 font-label text-label-lg text-light-on-surface">{item.category}</td>
                        <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">{item.lastEntry}</td>
                        <td className="px-4 py-3.5 font-label text-label-lg text-light-on-surface text-right tabular-nums">
                          {formatINR(item.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-light-surface-container-low border-t border-light-outline-variant">
                    <tr>
                      <td colSpan={2} className="px-4 py-3 font-label text-label-lg text-light-on-surface">Total Factory Expenses</td>
                      <td className="px-4 py-3 font-title text-title-md text-light-on-surface text-right tabular-nums">
                        {formatINR(totalExpenses)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Customer Payments & Outstanding Balances */}
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Customer Payments & Balances</h2>
              <div className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Customer</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Billed</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Paid</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {customerSummary.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-light-on-surface-variant">No customers found.</td>
                      </tr>
                    ) : (
                      customerSummary.map((cust) => (
                        <tr key={cust.id} className="hover:bg-light-surface-container-low transition-colors">
                          <td className="px-4 py-3.5">
                            <span className="font-label text-label-lg text-light-on-surface block">{cust.name}</span>
                            <span className="font-body text-body-md text-light-on-surface-variant">{cust.styleNos}</span>
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface text-right tabular-nums">
                            {formatINR(cust.billed)}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface text-right tabular-nums">
                            {formatINR(cust.paid)}
                          </td>
                          <td className={`px-4 py-3.5 font-label text-label-lg text-right tabular-nums ${cust.balance > 0 ? 'text-warning' : 'text-success'}`}>
                            {formatINR(cust.balance)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot className="bg-light-surface-container-low border-t border-light-outline-variant">
                    <tr>
                      <td className="px-4 py-3 font-label text-label-lg text-light-on-surface">Totals</td>
                      <td className="px-4 py-3 font-title text-title-md text-light-on-surface text-right tabular-nums">
                        {formatINR(totalRevenue)}
                      </td>
                      <td className="px-4 py-3 font-title text-title-md text-success text-right tabular-nums">
                        {formatINR(totalPaymentsReceived)}
                      </td>
                      <td className="px-4 py-3 font-title text-title-md text-warning text-right tabular-nums">
                        {formatINR(outstandingBalance)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Add Expense Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Add Factory Expense</h2>
              <button
                type="button"
                onClick={() => setIsExpenseModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-outline hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleCreateExpense}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Category</span>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Amount (₹)</span>
                <input
                  type="number"
                  min={0}
                  required
                  value={expAmount}
                  onChange={(e) => setExpAmount(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Date</span>
                <input
                  type="date"
                  required
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Description / Notes</span>
                <input
                  type="text"
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  placeholder="e.g. Cotton Jersey roll purchase"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Link to Style (Optional)</span>
                <select
                  value={expStyleId}
                  onChange={(e) => setExpStyleId(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                >
                  <option value="">-- None --</option>
                  {styles.map(s => (
                    <option key={s.id} value={s.id}>{s.style_no} - {s.style_name}</option>
                  ))}
                </select>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Record Customer Payment</h2>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-outline hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleCreatePayment}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Customer</span>
                <select
                  required
                  value={payCustomerId}
                  onChange={(e) => setPayCustomerId(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                >
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Amount Received (₹)</span>
                <input
                  type="number"
                  min={0}
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Date</span>
                <input
                  type="date"
                  required
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Payment Reference / UTR</span>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="e.g. UTR# 482910392"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Payment Mode</span>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                  <option value="UPI">UPI</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-50"
                >
                  {submitting ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
