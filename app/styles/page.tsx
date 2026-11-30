'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function StylesPage() {
  const [styles, setStyles] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Form state for new style
  const [styleNo, setStyleNo] = useState('')
  const [styleName, setStyleName] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [orderQty, setOrderQty] = useState(1000)
  const [orderValue, setOrderValue] = useState(15000)
  const [colours, setColours] = useState('Navy, White')
  const [sizes, setSizes] = useState('S, M, L, XL')
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchStylesAndCustomers()
  }, [])

  const fetchStylesAndCustomers = async () => {
    setLoading(true)
    try {
      const [stylesRes, customersRes] = await Promise.all([
        supabase.from('styles').select('*, customers(name)').order('created_at', { ascending: false }),
        supabase.from('customers').select('*'),
      ])

      if (stylesRes.data) setStyles(stylesRes.data)
      if (customersRes.data) setCustomers(customersRes.data)
    } catch (err) {
      console.error('Error fetching styles:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateStyle = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        alert('Please sign in first.')
        return
      }

      // Check or create customer
      let customerId = null
      if (customerName.trim()) {
        const existing = customers.find(c => c.name.toLowerCase() === customerName.trim().toLowerCase())
        if (existing) {
          customerId = existing.id
        } else {
          const { data: newCust, error: custErr } = await supabase
            .from('customers')
            .insert({ user_id: user.id, name: customerName.trim() })
            .select()
            .single()
          if (!custErr && newCust) {
            customerId = newCust.id
          }
        }
      }

      // Insert style
      const { data: newStyle, error: styleErr } = await supabase
        .from('styles')
        .insert({
          user_id: user.id,
          style_no: styleNo || `SF-${Math.floor(1000 + Math.random() * 9000)}`,
          style_name: styleName,
          customer_id: customerId,
          order_qty: Number(orderQty),
          order_value: Number(orderValue),
          colours,
          sizes,
          status: 'Cutting',
          image_url: imageUrl,
        })
        .select()
        .single()

      if (styleErr) {
        alert('Error creating style: ' + styleErr.message)
      } else if (newStyle) {
        // Create default production stages
        const stages = ['Cutting', 'Stitching', 'Finishing', 'Ironing', 'Packing', 'Dispatch']
        const rates = [0.45, 1.60, 0.40, 0.25, 0.30, 0.15]
        const stageInserts = stages.map((stage, idx) => ({
          style_id: newStyle.id,
          stage_name: stage,
          status: idx === 0 ? 'Ongoing' : 'Pending',
          rate_per_piece: rates[idx],
          quantity_done: 0,
        }))

        await supabase.from('production_stages').insert(stageInserts)

        setIsModalOpen(false)
        setStyleNo('')
        setStyleName('')
        setCustomerName('')
        fetchStylesAndCustomers()
      }
    } catch (err: any) {
      alert('Error: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const filteredStyles = styles.filter(s => {
    const matchesSearch =
      s.style_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.style_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.customers?.name || '').toLowerCase().includes(searchTerm.toLowerCase())

    if (statusFilter === 'All') return matchesSearch
    if (statusFilter === 'In Production') return matchesSearch && s.status !== 'Dispatched' && s.status !== 'Produced'
    if (statusFilter === 'Produced') return matchesSearch && (s.status === 'Dispatched' || s.status === 'Produced')
    return matchesSearch
  })

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Styles & Orders</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Click any style card to inspect stage progress, rates, and expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          <span>Add New Style</span>
        </button>
      </div>

      {/* Search & Stage Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <div className="relative flex items-center">
            <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none" aria-hidden="true">search</span>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search style no., name, or customer"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3.5 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {['All', 'In Production', 'Produced'].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                statusFilter === filter
                  ? 'bg-light-primary text-light-on-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {filter} ({filter === 'All' ? styles.length : filter === 'In Production' ? styles.filter(s => s.status !== 'Dispatched').length : styles.filter(s => s.status === 'Dispatched').length})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-light-on-surface-variant font-body">Loading styles...</div>
      ) : filteredStyles.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[48px] text-light-outline">checkroom</span>
          <h3 className="font-headline text-headline-md text-light-on-surface">No styles found</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">Get started by creating a new garment style and order.</p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Add New Style
          </button>
        </div>
      ) : (
        <section aria-label="Clothing Styles" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredStyles.map((style) => (
            <Link
              key={style.id}
              href={`/style-details/${style.id}`}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col hover:border-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors shadow-sm"
            >
              <div className="w-full aspect-[4/3] bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden">
                <img
                  src={style.image_url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'}
                  alt={style.style_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-on-surface-variant">{style.style_no}</span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-label text-label-sm ${
                      style.status === 'Dispatched' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'
                    }`}>
                      {style.status || 'Stitching'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-light-on-surface mt-1.5">{style.style_name}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    {style.customers?.name || 'Direct Order'} · {style.order_qty} pcs
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* Add New Style Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-lg p-6 flex flex-col gap-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">Add New Style & Order</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-light-outline hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleCreateStyle}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Style Number</span>
                  <input
                    type="text"
                    value={styleNo}
                    onChange={(e) => setStyleNo(e.target.value)}
                    placeholder="e.g. SF-1048"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Order Quantity (pcs)</span>
                  <input
                    type="number"
                    required
                    min={1}
                    value={orderQty}
                    onChange={(e) => setOrderQty(Number(e.target.value))}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Style Name</span>
                <input
                  type="text"
                  required
                  value={styleName}
                  onChange={(e) => setStyleName(e.target.value)}
                  placeholder="e.g. Cotton Poplin Shirt"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Customer Name</span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Northstar Apparel"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Colours</span>
                  <input
                    type="text"
                    value={colours}
                    onChange={(e) => setColours(e.target.value)}
                    placeholder="Navy, White, Grey"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Sizes</span>
                  <input
                    type="text"
                    value={sizes}
                    onChange={(e) => setSizes(e.target.value)}
                    placeholder="S, M, L, XL"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Order Value (₹)</span>
                  <input
                    type="number"
                    required
                    min={0}
                    value={orderValue}
                    onChange={(e) => setOrderValue(Number(e.target.value))}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Image URL</span>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Style'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
