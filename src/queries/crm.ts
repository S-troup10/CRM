import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'
import type { CrmRecord, CrmRecordWithRelations } from '../types/db'

export type PresentationFilter = 'all' | 'sent' | 'not'

export interface CrmListParams {
  page: number
  pageSize: number
  search?: string
  repId?: string
  status?: string
  presentationSent?: PresentationFilter
  productIds?: string[]
  sort?: 'last_spoke_to' | 'updated_at'
  sortDir?: 'asc' | 'desc'
}

const crmListKey = (params: CrmListParams) => ['crm-records', params]

export const useCrmRecords = (params: CrmListParams) =>
  useQuery({
    queryKey: crmListKey(params),
    queryFn: async () => {
      const {
        page,
        pageSize,
        search,
        repId,
        status,
        presentationSent,
        productIds,
        sort = 'updated_at',
        sortDir = 'desc',
      } = params

      const join =
        productIds && productIds.length
          ? 'crm_record_products!inner(product_id, products(name))'
          : 'crm_record_products(product_id, products(name))'

      let query = supabase
        .from('crm_records')
        .select(`*, reps(name), ${join}`, { count: 'exact' })

      if (search) {
        query = query.or(
          `customer_name.ilike.%${search}%,business_name.ilike.%${search}%,contact_number.ilike.%${search}%`,
        )
      }
      if (repId) query = query.eq('rep_id', repId)
      if (status) query = query.eq('status', status)
      if (presentationSent === 'sent') query = query.eq('presentation_sent', true)
      if (presentationSent === 'not') query = query.eq('presentation_sent', false)
      if (productIds && productIds.length) {
        query = query.in('crm_record_products.product_id', productIds)
      }

      query = query.order(sort, { ascending: sortDir === 'asc', nullsFirst: false })

      const from = (page - 1) * pageSize
      const to = from + pageSize - 1
      query = query.range(from, to)

      const { data, error, count } = await query
      if (error) throw error

      return { data: (data ?? []) as CrmRecordWithRelations[], count: count ?? 0 }
    },
  })

export const useCrmRecord = (id?: string | null) =>
  useQuery({
    queryKey: ['crm-record', id],
    enabled: Boolean(id),
    queryFn: async () => {
      if (!id) return null
      const { data, error } = await supabase
        .from('crm_records')
        .select('*, reps(name), crm_record_products(product_id, products(name))')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as CrmRecordWithRelations
    },
  })

interface CrmMutationInput {
  record: Omit<CrmRecord, 'id' | 'created_at' | 'updated_at'>
  productIds: string[]
}

export const useCreateCrmRecord = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ record, productIds }: CrmMutationInput) => {
      const { data, error } = await supabase
        .from('crm_records')
        .insert(record)
        .select('*')
        .single()
      if (error) throw error

      if (productIds.length) {
        const inserts = productIds.map((productId) => ({
          record_id: data.id,
          product_id: productId,
        }))
        const { error: joinError } = await supabase
          .from('crm_record_products')
          .insert(inserts)
        if (joinError) throw joinError
      }

      return data as CrmRecord
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['crm-records'] })
      client.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

interface CrmUpdateInput {
  id: string
  record: Partial<CrmRecord>
  productIds: string[]
}

export const useUpdateCrmRecord = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, record, productIds }: CrmUpdateInput) => {
      const { data, error } = await supabase
        .from('crm_records')
        .update(record)
        .eq('id', id)
        .select('*')
        .single()
      if (error) throw error

      const { error: clearError } = await supabase
        .from('crm_record_products')
        .delete()
        .eq('record_id', id)
      if (clearError) throw clearError

      if (productIds.length) {
        const inserts = productIds.map((productId) => ({
          record_id: id,
          product_id: productId,
        }))
        const { error: joinError } = await supabase
          .from('crm_record_products')
          .insert(inserts)
        if (joinError) throw joinError
      }

      return data as CrmRecord
    },
    onSuccess: (_, variables) => {
      client.invalidateQueries({ queryKey: ['crm-records'] })
      client.invalidateQueries({ queryKey: ['crm-record', variables.id] })
      client.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export const useDeleteCrmRecord = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('crm_records').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['crm-records'] })
      client.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
