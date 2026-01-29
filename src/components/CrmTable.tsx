import Badge from './ui/Badge'
import Card from './ui/Card'
import Button from './ui/Button'
import { Table, TCell, THead, THeadCell, TRow } from './ui/Table'
import type { CrmRecordWithRelations } from '../types/db'
import { formatDate } from '../lib/utils'

interface CrmTableProps {
  records: CrmRecordWithRelations[]
  loading?: boolean
  error?: string | null
  onRowClick: (record: CrmRecordWithRelations) => void
  onMarkSpoke: (record: CrmRecordWithRelations) => void
}

const statusTone = (status: string) => {
  if (status === 'Won') return 'success'
  if (status === 'Lost') return 'danger'
  if (status === 'In Progress') return 'accent'
  return 'neutral'
}

const CrmTable = ({ records, loading, error, onRowClick, onMarkSpoke }: CrmTableProps) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-12 rounded-xl border border-white/15 bg-white/5 animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card className="flex items-center justify-between border border-danger/40">
        <div>
          <p className="text-sm font-semibold text-white">Unable to load records</p>
          <p className="text-xs text-danger">{error}</p>
        </div>
      </Card>
    )
  }

  if (records.length === 0) {
    return (
      <Card>
        <p className="text-sm font-semibold text-white">No results yet</p>
        <p className="text-xs text-white/70">
          Adjust filters or add a new record to start tracking leads.
        </p>
      </Card>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/20">
      <Table className="min-w-[980px] border-separate border-spacing-y-2">
        <THead>
          <tr className="bg-[#161616]">
            <THeadCell>Customer</THeadCell>
            <THeadCell>Business</THeadCell>
            <THeadCell>Rep</THeadCell>
            <THeadCell>Phone</THeadCell>
            <THeadCell>Last Spoke</THeadCell>
            <THeadCell>Presentation</THeadCell>
            <THeadCell>Status</THeadCell>
            <THeadCell>Products</THeadCell>
            <THeadCell>Spoke Today</THeadCell>
          </tr>
        </THead>
        <tbody>
          {records.map((record) => (
            <TRow
              key={record.id}
              className="cursor-pointer border border-white/15 bg-[#151515] hover:bg-white/5"
              onClick={() => onRowClick(record)}
            >
              <TCell className="font-semibold">{record.customer_name}</TCell>
              <TCell>{record.business_name ?? '—'}</TCell>
              <TCell>{record.reps?.name ?? '—'}</TCell>
              <TCell>{record.contact_number ?? '—'}</TCell>
              <TCell>{formatDate(record.last_spoke_to)}</TCell>
              <TCell>
                {record.presentation_sent ? (
                  <Badge tone="success">Sent</Badge>
                ) : (
                  <Badge tone="neutral">Not sent</Badge>
                )}
              </TCell>
              <TCell>
                <Badge tone={statusTone(record.status)}>{record.status}</Badge>
              </TCell>
              <TCell>
                <div className="flex flex-wrap gap-2">
                  {(record.crm_record_products ?? []).length === 0 ? (
                    <span className="text-xs text-white/60">—</span>
                  ) : null}
                  {(record.crm_record_products ?? []).map((item) => (
                    <span
                      key={item.product_id}
                      className="rounded-full border border-white/20 bg-white/5 px-2 py-1 text-xs text-white/70"
                    >
                      {item.products?.name ?? 'Product'}
                    </span>
                  ))}
                </div>
              </TCell>
              <TCell>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={(event) => {
                    event.stopPropagation()
                    onMarkSpoke(record)
                  }}
                >
                  Mark today
                </Button>
              </TCell>
            </TRow>
          ))}
        </tbody>
      </Table>
    </div>
  )
}

export default CrmTable
