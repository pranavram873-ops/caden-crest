'use client'

import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ReportsPage() {
  const [styles, setStyles] = useState<any[]>([])
  const [expenses, setExpenses] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState('all') // all, nov2026, custom

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    setLoading(true)
    try {
      const [stylesRes, expensesRes, paymentsRes] = await Promise.all([
        supabase.from('styles').select('*, customers(name)').order('created_at', { ascending: false }),
        supabase.from('expenses').select('*'),
        supabase.from('payments').select('*, customers(name)'),
      ])

      if (stylesRes.data) setStyles(stylesRes.data)
      if (expensesRes.data) setExpenses(expensesRes.data)
      if (paymentsRes.data) setPayments(paymentsRes.data)
    } catch (err) {
      console.error('Error fetching report data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Filter based on date filter if needed
  const filteredExpenses = expenses.filter(e => {
    if (dateFilter === 'nov2026') {
      return e.date && e.date.startsWith('2026-11')
    }
    return true
  })

  const filteredPayments = payments.filter(p => {
    if (dateFilter === 'nov2026') {
      return p.date && p.date.startsWith('2026-11')
    }
    return true
  })

  const totalRevenue = styles.reduce((acc, s) => acc + Number(s.order_value || 0), 0)
  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
  const totalPaymentsReceived = filteredPayments.reduce((acc, p) => acc + Number(p.amount || 0), 0)
  const netProfit = totalRevenue - totalExpenses
  const totalProductionQty = styles.reduce((acc, s) => acc + (s.order_qty || 0), 0)

  const formatINR = (amount: number) => {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Financial & Production Reports</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Comprehensive workshop aggregates derived from canonical database records.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
          >
            <option value="all">All Time Records</option>
            <option value="nov2026">November 2026</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-light-on-surface-variant font-body">Generating report metrics...</div>
      ) : (
        <div className="flex flex-col gap-8">
          {/* Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Gross Revenue</span>
              <p className="font-display text-display-lg text-light-on-surface tabular-nums">{formatINR(totalRevenue)}</p>
              <span className="font-body text-body-md text-light-on-surface-variant">{styles.length} total styles/orders</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Expenses</span>
              <p className="font-display text-display-lg text-light-on-surface tabular-nums">{formatINR(totalExpenses)}</p>
              <span className="font-body text-body-md text-light-on-surface-variant">{filteredExpenses.length} expense entries</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Net Profit</span>
              <p className={`font-display text-display-lg tabular-nums ${netProfit >= 0 ? 'text-success' : 'text-light-error'}`}>
                {formatINR(netProfit)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0'}% margin
              </span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Volume</span>
              <p className="font-display text-display-lg text-light-on-surface tabular-nums">{totalProductionQty.toLocaleString('en-IN')} pcs</p>
              <span className="font-body text-body-md text-light-on-surface-variant">Ordered & processed</span>
            </article>
          </section>

          {/* Detailed Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Orders & Values */}
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Order Values & Status</h2>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Style</th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Qty</th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {styles.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-4 text-center text-light-on-surface-variant">No styles found.</td></tr>
                    ) : (
                      styles.map(s => (
                        <tr key={s.id} className="hover:bg-light-surface-container-low">
                          <td className="px-4 py-3 font-label text-label-md text-light-on-surface">{s.style_no} - {s.style_name}</td>
                          <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded bg-warning-container text-on-warning-container">{s.status}</span></td>
                          <td className="px-4 py-3 text-right tabular-nums">{s.order_qty} pcs</td>
                          <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(Number(s.order_value))}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Payments Log */}
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Payments Received Log</h2>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Date / Ref</th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Customer</th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Mode</th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {filteredPayments.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-4 text-center text-light-on-surface-variant">No payments recorded.</td></tr>
                    ) : (
                      filteredPayments.map(p => (
                        <tr key={p.id} className="hover:bg-light-surface-container-low">
                          <td className="px-4 py-3">
                            <span className="font-label text-label-sm block text-light-on-surface">{p.date}</span>
                            <span className="text-xs text-light-on-surface-variant">{p.reference || 'N/A'}</span>
                          </td>
                          <td className="px-4 py-3 font-body text-body-md text-light-on-surface">{p.customers?.name || 'Customer'}</td>
                          <td className="px-4 py-3 text-xs text-light-on-surface-variant">{p.payment_mode}</td>
                          <td className="px-4 py-3 text-right tabular-nums font-semibold text-success">{formatINR(Number(p.amount))}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
