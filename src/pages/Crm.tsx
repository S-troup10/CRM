import { useMemo, useState } from 'react'
import CrmDrawer from '../components/CrmDrawer'
import CrmTable from '../components/CrmTable'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import MultiSelect from '../components/MultiSelect'
import { useCrmRecords, useUpdateCrmRecord } from '../queries/crm'
import { useProducts } from '../queries/products'
import { useReps } from '../queries/reps'
import type { CrmRecordWithRelations } from '../types/db'
import { addDaysISO, todayISO } from '../lib/utils'
import { useToast } from '../components/ui/Toast'

const PAGE_SIZE = 10

const Crm = () => {
  const [search, setSearch] = useState('')
  const [repFilter, setRepFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [presentationFilter, setPresentationFilter] = useState('all')
  const [productFilter, setProductFilter] = useState<string[]>([])
  const [sortField, setSortField] = useState<'last_spoke_to' | 'updated_at'>(
    'updated_at',
  )
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeRecord, setActiveRecord] = useState<CrmRecordWithRelations | null>(null)
  const [showFollowUpModal, setShowFollowUpModal] = useState(false)
  const [followUpName, setFollowUpName] = useState<string | null>(null)

  const { data: reps = [] } = useReps(true)
  const { data: products = [] } = useProducts(true)
  const updateRecord = useUpdateCrmRecord()
  const { push } = useToast()

  const query = useCrmRecords({
    page,
    pageSize: PAGE_SIZE,
    search: search.trim() || undefined,
    repId: repFilter || undefined,
    status: statusFilter || undefined,
    presentationSent: presentationFilter as 'all' | 'sent' | 'not',
    productIds: productFilter.length ? productFilter : undefined,
    sort: sortField,
    sortDir,
  })

  const totalPages = useMemo(() => {
    if (!query.data) return 1
    return Math.max(1, Math.ceil(query.data.count / PAGE_SIZE))
  }, [query.data])

  const totalCount = query.data?.count ?? 0
  const pageStart = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const pageEnd = Math.min(page * PAGE_SIZE, totalCount)
  const hasFilters =
    search.trim().length > 0 ||
    repFilter ||
    statusFilter ||
    presentationFilter !== 'all' ||
    productFilter.length > 0

  const openNew = () => {
    setActiveRecord(null)
    setDrawerOpen(true)
  }

  const openEdit = (record: CrmRecordWithRelations) => {
    setActiveRecord(record)
    setDrawerOpen(true)
  }

  const clearFilters = () => {
    setSearch('')
    setRepFilter('')
    setStatusFilter('')
    setPresentationFilter('all')
    setProductFilter([])
    setPage(1)
  }

  const handleMarkSpoke = async (record: CrmRecordWithRelations) => {
    try {
      await updateRecord.mutateAsync({
        id: record.id,
        record: {
          last_spoke_to: todayISO(),
          next_follow_up_at: addDaysISO(7),
          updated_at: new Date().toISOString(),
        },
        productIds: record.crm_record_products?.map((item) => item.product_id) ?? [],
      })
      setFollowUpName(record.customer_name)
      setShowFollowUpModal(true)
      push({ title: 'Marked as spoke today', tone: 'success' })
    } catch (error) {
      push({
        title: 'Update failed',
        description: (error as Error).message,
        tone: 'danger',
      })
    }
  }

  const productOptions = products.map((item) => ({ id: item.id, name: item.name }))

  return (
    <div className="space-y-6">
      <div className="section-card sticky top-4 z-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="kicker">CRM</p>
            <h2 className="font-display text-2xl text-white">Lead command center</h2>
            <p className="text-xs text-white/70">Filter, qualify, and convert faster.</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="w-full sm:w-80 lg:w-96">
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="Search customer, business, phone"
              />
            </div>
            <Button onClick={openNew}>New Record</Button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-6">
          <div>
            <p className="field-label">Rep</p>
            <Select
              className="mt-2"
              value={repFilter}
              onChange={(event) => {
                setRepFilter(event.target.value)
                setPage(1)
              }}
            >
              <option value="">All reps</option>
              {reps.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <p className="field-label">Status</p>
            <Select
              className="mt-2"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setPage(1)
              }}
            >
              <option value="">All statuses</option>
              <option value="New">New</option>
              <option value="In Progress">In Progress</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </Select>
          </div>
          <div>
            <p className="field-label">Presentation</p>
            <Select
              className="mt-2"
              value={presentationFilter}
              onChange={(event) => {
                setPresentationFilter(event.target.value)
                setPage(1)
              }}
            >
              <option value="all">All</option>
              <option value="sent">Sent</option>
              <option value="not">Not Sent</option>
            </Select>
          </div>
          <div className="lg:col-span-2">
            <p className="field-label">Products</p>
            <div className="mt-2">
              <MultiSelect
                options={productOptions}
                value={productFilter}
                onChange={(next) => {
                  setProductFilter(next)
                  setPage(1)
                }}
                placeholder="Filter products"
              />
            </div>
          </div>
          <div>
            <p className="field-label">Sort</p>
            <div className="mt-2 flex gap-2">
              <Select
                value={sortField}
                onChange={(event) =>
                  setSortField(event.target.value as 'last_spoke_to' | 'updated_at')
                }
              >
                <option value="updated_at">Updated</option>
                <option value="last_spoke_to">Last spoke</option>
              </Select>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              >
                {sortDir === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/70">
          <span>
            {totalCount === 0
              ? 'No results yet'
              : `Showing ${pageStart}-${pageEnd} of ${totalCount}`}
          </span>
          {hasFilters ? (
            <Button size="sm" variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>

      <Card>
        <CrmTable
          records={query.data?.data ?? []}
          loading={query.isLoading}
          error={query.error ? 'Failed to load CRM records.' : null}
          onRowClick={openEdit}
          onMarkSpoke={handleMarkSpoke}
        />

        <div className="mt-4 flex items-center justify-between text-xs text-white/70">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      <CrmDrawer
        open={drawerOpen}
        record={activeRecord}
        reps={reps}
        products={products}
        onClose={() => setDrawerOpen(false)}
      />

      {showFollowUpModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setShowFollowUpModal(false)}
          />
          <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#151515] p-6 shadow-panel">
            <p className="kicker">Follow-up scheduled</p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              Next follow-up set
            </h3>
            <p className="mt-2 text-sm text-white/70">
              {followUpName ? `${followUpName} has` : 'This record has'} been marked
              as spoken to today. The next follow-up is set to one week from now.
            </p>
            <div className="mt-5 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setShowFollowUpModal(false)}>
                Got it
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Crm
