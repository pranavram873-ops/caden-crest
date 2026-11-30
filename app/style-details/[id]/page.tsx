'use client'

import React, { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function StyleDetailsPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  // Handle Next.js 15 async params or synchronous params
  const resolvedParams = use(Promise.resolve(params))
  const id = resolvedParams.id

  const [style, setStyle] = useState<any>(null)
  const [stages, setStages] = useState<any[]>([])
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editingStage, setEditingStage] = useState<any>(null)
  const [editQty, setEditQty] = useState(0)
  const [editRate, setEditRate] = useState(0)
  const [editStatus, setEditStatus] = useState('Pending')

  useEffect(() => {
    if (id) {
      fetchStyleDetails()
    }
  }, [id])

  const fetchStyleDetails = async () => {
    setLoading(true)
    try {
      const [styleRes, stagesRes, expRes] = await Promise.all([
        supabase.from('styles').select('*, customers(name, email, phone)').eq('id', id).single(),
        supabase.from('production_stages').select('*').eq('style_id', id),
        supabase.from('expenses').select('*').eq('style_id', id),
      ])

      if (styleRes.data) setStyle(styleRes.data)
      if (stagesRes.data) {
        // Sort stages in logical order
        const stageOrder = ['Cutting', 'Stitching', 'Finishing', 'Ironing', 'Packing', 'Dispatch']
        const sorted = stagesRes.data.sort(
          (a, b) => stageOrder.indexOf(a.stage_name) - stageOrder.indexOf(b.stage_name)
        )
        setStages(sorted)
      }
      if (expRes.data) setExpenses(expRes.data)
    } catch (err) {
      console.error('Error fetching style details:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStage) return

    try {
      const { error } = await supabase
        .from('production_stages')
        .update({
          quantity_done: Number(editQty),
          rate_per_piece: Number(editRate),
          status: editStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingStage.id)

      if (error) {
        alert('Error updating stage: ' + error.message)
      } else {
        setEditingStage(null)
        fetchStyleDetails()
      }
    } catch (err: any) {
      alert('Error: ' + err.message)
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-light-on-surface-variant font-body">Loading style details...</div>
  }

  if (!style) {
    return (
      <div className="py-12 text-center flex flex-col items-center gap-3">
        <h2 className="font-headline text-headline-lg text-light-on-surface">Style not found</h2>
        <Link href="/styles" className="font-label text-label-md text-light-primary hover:underline">
          Return to Styles
        </Link>
      </div>
    )
  }

  const orderQty = style.order_qty || 0
  const orderValue = Number(style.order_value || 0)
  const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
  const estProfit = orderValue - totalExpenses

  // Calculate total stage labor payable
  const totalStageLabor = stages.reduce((acc, s) => acc + (s.quantity_done || 0) * Number(s.rate_per_piece || 0), 0)

  // Overall completed pieces (based on last stage or stitching/packing)
  const stitchingStage = stages.find(s => s.stage_name === 'Stitching') || stages[0]
  const completedPieces = stitchingStage ? stitchingStage.quantity_done : 0
  const progressPercent = orderQty > 0 ? Math.min(100, Math.round((completedPieces / orderQty) * 100)) : 0

  const formatINR = (amount: number) => {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Contextual Back Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div className="flex items-start gap-3">
          <Link
            href="/styles"
            aria-label="Back to styles"
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low mt-0.5"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-mono text-mono-md px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container">
                {style.style_no}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                {style.status || 'In Production'}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface mt-1.5">{style.style_name}</h1>
          </div>
        </div>
      </div>

      {/* Style Photo, Specifications & Financial Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col shadow-sm">
          <div className="w-full aspect-[4/3] lg:flex-1 bg-light-surface-container-low overflow-hidden">
            <img
              src={style.image_url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'}
              alt={style.style_name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-9 flex flex-col gap-4 justify-between">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 grid grid-cols-2 lg:grid-cols-12 gap-5 shadow-sm">
            <div className="lg:col-span-2">
              <span className="font-label text-label-sm text-light-on-surface-variant block">Order Qty</span>
              <span className="font-title text-title-md text-light-on-surface mt-1 block tabular-nums">{orderQty.toLocaleString('en-IN')} pcs</span>
            </div>
            <div className="lg:col-span-4">
              <span className="font-label text-label-sm text-light-on-surface-variant block">Colours</span>
              <span className="font-body text-body-md text-light-on-surface mt-1 block">{style.colours || 'N/A'}</span>
            </div>
            <div className="lg:col-span-2">
              <span className="font-label text-label-sm text-light-on-surface-variant block">Sizes</span>
              <span className="font-body text-body-md text-light-on-surface mt-1 block">{style.sizes || 'N/A'}</span>
            </div>
            <div className="lg:col-span-4">
              <span className="font-label text-label-sm text-light-on-surface-variant block">Customer</span>
              <span className="font-body text-body-md text-light-on-surface mt-1 block">{style.customers?.name || 'Direct Order'}</span>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 grid grid-cols-3 gap-4 shadow-sm">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">Order Value</span>
              <span className="font-title text-title-md text-light-on-surface mt-1 block tabular-nums">{formatINR(orderValue)}</span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">Expenses</span>
              <span className="font-title text-title-md text-light-on-surface mt-1 block tabular-nums">{formatINR(totalExpenses)}</span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">Est. Profit</span>
              <span className={`font-title text-title-md mt-1 block tabular-nums ${estProfit >= 0 ? 'text-success' : 'text-light-error'}`}>
                {formatINR(estProfit)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Production Progress Timeline & Stage Table */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">Production Stage Breakdown</h2>
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            Overall Progress: {completedPieces.toLocaleString('en-IN')} / {orderQty.toLocaleString('en-IN')} pcs ({progressPercent}%)
          </span>
        </div>

        {/* Horizontal Progress Timeline */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4 shadow-sm">
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 relative">
            {stages.map((stage, idx) => (
              <div key={stage.id} className="flex flex-col sm:items-center gap-1.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                  stage.status === 'Completed' ? 'bg-success text-on-success' : stage.status === 'Ongoing' ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container border border-light-outline-variant text-light-outline'
                }`}>
                  {stage.status === 'Completed' ? '✓' : idx + 1}
                </div>
                <span className="font-label text-label-md text-light-on-surface">{stage.stage_name}</span>
                <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                  {stage.quantity_done} / {orderQty}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stage Rates & Payment Table */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Stage</th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Qty Done</th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Rate / Piece</th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Total Payment</th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {stages.map((stage) => {
                const stageTotal = (stage.quantity_done || 0) * Number(stage.rate_per_piece || 0)
                return (
                  <tr key={stage.id} className="hover:bg-light-surface-container-low transition-colors">
                    <td className="px-4 py-3.5 font-label text-label-lg text-light-on-surface">{stage.stage_name}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-label text-label-sm ${
                        stage.status === 'Completed' ? 'bg-success-container text-on-success-container' : stage.status === 'Ongoing' ? 'bg-warning-container text-on-warning-container' : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}>
                        {stage.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface text-right tabular-nums">
                      {stage.quantity_done.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface text-right tabular-nums">
                      {formatINR(Number(stage.rate_per_piece))}
                    </td>
                    <td className="px-4 py-3.5 font-label text-label-lg text-light-on-surface text-right tabular-nums">
                      {formatINR(stageTotal)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStage(stage)
                          setEditQty(stage.quantity_done)
                          setEditRate(stage.rate_per_piece)
                          setEditStatus(stage.status)
                        }}
                        className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-label text-light-primary hover:bg-light-surface-container"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="bg-light-surface-container-low border-t border-light-outline-variant">
              <tr>
                <td colSpan={4} className="px-4 py-3 font-label text-label-lg text-light-on-surface text-right">
                  Total Stage Labor Payable
                </td>
                <td colSpan={2} className="px-4 py-3 font-title text-title-md text-light-on-surface text-right tabular-nums">
                  {formatINR(totalStageLabor)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Update Stage Modal */}
      {editingStage && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Update {editingStage.stage_name} Stage</h2>
              <button
                type="button"
                onClick={() => setEditingStage(null)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-outline hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleUpdateStage}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Quantity Done (pcs)</span>
                <input
                  type="number"
                  min={0}
                  max={orderQty}
                  required
                  value={editQty}
                  onChange={(e) => setEditQty(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Rate per Piece (₹)</span>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={editRate}
                  onChange={(e) => setEditRate(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Status</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                >
                  <option value="Pending">Pending</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setEditingStage(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
