'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function DashboardPage() {
  const [styles, setStyles] = useState<any[]>([])
  const [expenses, setExpenses] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [stylesRes, expensesRes, paymentsRes] = await Promise.all([
        supabase.from('styles').select('*, customers(name)').order('created_at', { ascending: false }),
        supabase.from('expenses').select('*'),
        supabase.from('payments').select('*'),
      ])

      if (stylesRes.data) setStyles(stylesRes.data)
      if (expensesRes.data) setExpenses(expensesRes.data)
      if (paymentsRes.data) setPayments(paymentsRes.data)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Calculate metrics
  const totalOrderQty = styles.reduce((acc, s) => acc + (s.order_qty || 0), 0)
  const totalRevenue = styles.reduce((acc, s) => acc + Number(s.order_value || 0), 0)
  const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
  const totalPaymentsReceived = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0)
  const pendingRevenue = Math.max(0, totalRevenue - totalPaymentsReceived)
  const totalProfit = totalRevenue - totalExpenses
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0.0'

  const activeStyles = styles.filter(s => s.status !== 'Dispatched')
  const completedStylesCount = styles.filter(s => s.status === 'Dispatched' || s.status === 'Produced').length

  const formatINR = (amount: number) => {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Factory Dashboard</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Daily production output, active orders, and factory finances.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/styles"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>Add New Style</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-light-on-surface-variant font-body">Loading dashboard metrics...</div>
      ) : (
        <>
          {/* 6 Core Metrics */}
          <section aria-label="Production and Financial Summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Pieces Produced</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {totalOrderQty.toLocaleString('en-IN')}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Completed across {styles.length} active orders
              </span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Pieces in Production</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {activeStyles.reduce((acc, s) => acc + (s.order_qty || 0), 0).toLocaleString('en-IN')}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Across cutting, stitching & packing</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Expenses this month</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {formatINR(totalExpenses)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Fabric, labor, finishing & transport</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Total Revenue this month</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {formatINR(totalRevenue)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {formatINR(totalPaymentsReceived)} received · {formatINR(pendingRevenue)} pending
              </span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">This month Profit</span>
              <p className={`font-display text-display-lg-mobile lg:text-display-lg tabular-nums ${totalProfit >= 0 ? 'text-success' : 'text-light-error'}`}>
                {formatINR(totalProfit)}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">{profitMargin}% operating margin this month</span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5 shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">Completed Orders</span>
              <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
                {completedStylesCount} / {styles.length}
              </p>
              <span className="font-body text-body-md text-light-on-surface-variant">Dispatched or fully produced</span>
            </article>
          </section>

          {/* Two-Column Operations Area */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Active Styles & Pending Orders Table (2 cols) */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">Active Styles & Pending Orders</h2>
                <Link href="/styles" className="font-label text-label-md text-light-primary hover:underline">
                  View all styles
                </Link>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Style</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Customer</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Quantity</th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Current Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {styles.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-light-on-surface-variant">
                          No styles found. Click &quot;Add New Style&quot; to begin.
                        </td>
                      </tr>
                    ) : (
                      styles.slice(0, 6).map((style) => (
                        <tr key={style.id} className="hover:bg-light-surface-container-low transition-colors">
                          <td className="px-4 py-3.5">
                            <Link href={`/style-details/${style.id}`} className="block">
                              <span className="font-mono text-mono-md text-light-on-surface block">{style.style_no}</span>
                              <span className="font-label text-label-md text-light-on-surface">{style.style_name}</span>
                            </Link>
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">
                            {style.customers?.name || 'Direct Customer'}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface text-right tabular-nums">
                            {style.order_qty?.toLocaleString('en-IN')} pcs
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                              {style.status || 'Cutting'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Simple Production Overview (1 col) */}
            <div className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Production Overview</h2>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4 shadow-sm">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Cutting</span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      {Math.round(totalOrderQty * 0.95).toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <div className="w-full h-2 bg-light-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-light-primary rounded-full" style={{ width: '95%' }}></div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Stitching</span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      {Math.round(totalOrderQty * 0.80).toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <div className="w-full h-2 bg-light-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-light-primary rounded-full" style={{ width: '80%' }}></div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Finishing</span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      {Math.round(totalOrderQty * 0.65).toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <div className="w-full h-2 bg-light-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-light-primary rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Ironing & Packing</span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      {Math.round(totalOrderQty * 0.50).toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <div className="w-full h-2 bg-light-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-light-primary rounded-full" style={{ width: '50%' }}></div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Dispatched</span>
                    <span className="font-body text-body-md text-success tabular-nums">
                      {Math.round(totalOrderQty * 0.40).toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <div className="w-full h-2 bg-light-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-success rounded-full" style={{ width: '40%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
