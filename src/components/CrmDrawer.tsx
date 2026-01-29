import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { useAuth } from '../lib/auth'
import { addDaysISO, cn, todayISO } from '../lib/utils'
import type { CrmRecordWithRelations, Product, Rep, Status } from '../types/db'
import {
  useCreateCrmRecord,
  useCrmRecord,
  useDeleteCrmRecord,
  useUpdateCrmRecord,
} from '../queries/crm'
import Drawer from './ui/Drawer'
import Button from './ui/Button'
import Input from './ui/Input'
import Select from './ui/Select'
import MultiSelect from './MultiSelect'
import { useToast } from './ui/Toast'

const statusOptions: Status[] = ['New', 'In Progress', 'Won', 'Lost']

const schema = z.object({
  customer_name: z.string().min(1, 'Customer name is required'),
  business_name: z.string().optional(),
  rep_id: z.string().optional(),
  contact_number: z.string().optional(),
  last_spoke_to: z.string().optional(),
  presentation_sent: z.boolean().default(false),
  presentation_sent_at: z.string().optional(),
  products: z.array(z.string()).default([]),
  notes: z.string().optional(),
  status: z.enum(statusOptions),
  next_follow_up_at: z.string().optional(),
})

export type CrmFormValues = z.infer<typeof schema>

interface CrmDrawerProps {
  open: boolean
  record?: CrmRecordWithRelations | null
  reps: Rep[]
  products: Product[]
  onClose: () => void
}

const toFormValues = (record?: CrmRecordWithRelations | null): CrmFormValues => ({
  customer_name: record?.customer_name ?? '',
  business_name: record?.business_name ?? '',
  rep_id: record?.rep_id ?? '',
  contact_number: record?.contact_number ?? '',
  last_spoke_to: record?.last_spoke_to ?? todayISO(),
  presentation_sent: record?.presentation_sent ?? false,
  presentation_sent_at: record?.presentation_sent ? record.presentation_sent_at ?? todayISO() : '',
  products: record?.crm_record_products?.map((item) => item.product_id) ?? [],
  notes: record?.notes ?? '',
  status: record?.status ?? 'New',
  next_follow_up_at: record?.next_follow_up_at ?? todayISO(),
})

const CrmDrawer = ({ open, record, reps, products, onClose }: CrmDrawerProps) => {
  const { user } = useAuth()
  const { push } = useToast()
  const isEditing = Boolean(record?.id)
  const { data: fullRecord } = useCrmRecord(record?.id)
  const activeRecord = fullRecord ?? record

  const form = useForm<CrmFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(activeRecord),
  })

  const createMutation = useCreateCrmRecord()
  const updateMutation = useUpdateCrmRecord()
  const deleteMutation = useDeleteCrmRecord()
  const saving = createMutation.isPending || updateMutation.isPending
  const deleting = deleteMutation.isPending

  useEffect(() => {
    form.reset(toFormValues(activeRecord))
  }, [activeRecord, form])

  const presentationSent = useWatch({
    control: form.control,
    name: 'presentation_sent',
  })

  const productValues = useWatch({
    control: form.control,
    name: 'products',
  })

  const productsOptions = useMemo(
    () => products.map((item) => ({ id: item.id, name: item.name })),
    [products],
  )

  const onSubmit = form.handleSubmit(async (values) => {
    if (!user) return

    const basePayload = {
      customer_name: values.customer_name,
      business_name: values.business_name?.trim() || null,
      rep_id: values.rep_id || null,
      contact_number: values.contact_number?.trim() || null,
      last_spoke_to: values.last_spoke_to || null,
      presentation_sent: values.presentation_sent,
      presentation_sent_at: values.presentation_sent
        ? values.presentation_sent_at || values.last_spoke_to || todayISO()
        : null,
      status: values.status,
      notes: values.notes?.trim() || null,
      next_follow_up_at: values.next_follow_up_at || null,
    }

    try {
      if (isEditing && record?.id) {
        await updateMutation.mutateAsync({
          id: record.id,
          record: {
            ...basePayload,
            updated_at: new Date().toISOString(),
          },
          productIds: values.products,
        })
        push({ title: 'Record updated', tone: 'success' })
      } else {
        await createMutation.mutateAsync({
          record: {
            ...basePayload,
            owner_id: user.id,
          },
          productIds: values.products,
        })
        push({ title: 'Record created', tone: 'success' })
      }
      onClose()
    } catch (error) {
      push({
        title: 'Save failed',
        description: (error as Error).message,
        tone: 'danger',
      })
    }
  })

  const handleDelete = async () => {
    if (!record?.id) return
    const ok = window.confirm('Delete this record? This cannot be undone.')
    if (!ok) return

    try {
      await deleteMutation.mutateAsync(record.id)
      push({ title: 'Record deleted', tone: 'success' })
      onClose()
    } catch (error) {
      push({
        title: 'Delete failed',
        description: (error as Error).message,
        tone: 'danger',
      })
    }
  }

  return (
    <Drawer
      open={open}
      title={isEditing ? 'Edit CRM Record' : 'New CRM Record'}
      onClose={onClose}
      actions={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {isEditing ? (
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button size="sm" onClick={onSubmit} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      }
    >
      <form className="space-y-6" onSubmit={onSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="field-label">Customer Name</p>
            <Input {...form.register('customer_name')} placeholder="Jane Doe" />
            {form.formState.errors.customer_name ? (
              <p className="mt-1 text-xs text-danger">
                {form.formState.errors.customer_name.message}
              </p>
            ) : null}
          </div>
          <div>
            <p className="field-label">Business Name</p>
            <Input {...form.register('business_name')} placeholder="Dynk Holdings" />
          </div>
          <div>
            <p className="field-label">Rep</p>
            <Select {...form.register('rep_id')}>
              <option value="">Unassigned</option>
              {reps.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <p className="field-label">Contact Number</p>
            <Input {...form.register('contact_number')} placeholder="(555) 238-2940" />
          </div>
          <div>
            <p className="field-label">Last Spoke</p>
            <Input type="date" {...form.register('last_spoke_to')} />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => form.setValue('last_spoke_to', todayISO())}
              >
                Mark spoke today
              </Button>
            </div>
          </div>
          <div>
            <p className="field-label">Next Follow-up</p>
            <Input type="date" {...form.register('next_follow_up_at')} />
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => form.setValue('next_follow_up_at', addDaysISO(7))}
              >
                Set 7 days out
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="field-label">Presentation Sent</p>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-white">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-white/30 bg-transparent"
                  {...form.register('presentation_sent')}
                />
                Sent
              </label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  form.setValue('presentation_sent', true)
                  form.setValue('presentation_sent_at', todayISO())
                }}
              >
                Mark sent today
              </Button>
            </div>
            <Input
              type="date"
              {...form.register('presentation_sent_at')}
              className={cn(!presentationSent && 'opacity-60')}
              disabled={!presentationSent}
            />
          </div>
          <div>
            <p className="field-label">Status</p>
            <Select {...form.register('status')}>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-4">
          <p className="field-label">Products Offered</p>
          <div className="mt-3">
            <MultiSelect
              options={productsOptions}
              value={productValues ?? []}
              onChange={(next) => form.setValue('products', next)}
              placeholder="Select products"
            />
          </div>
        </div>

        <div className="mt-4">
          <p className="field-label">Notes</p>
          <div className="mt-3">
            <textarea
              {...form.register('notes')}
              rows={6}
              className="w-full rounded-xl border border-white/15 bg-[#1a1a1a] px-4 py-3 text-sm text-white placeholder:text-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              placeholder="Summaries, objections, next steps..."
            />
          </div>
        </div>
      </form>
    </Drawer>
  )
}

export default CrmDrawer
