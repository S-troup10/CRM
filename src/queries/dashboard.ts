import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'

const DAYS_OVERDUE = 14

export const useDashboard = () =>
  useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_records')
        .select('id, status, rep_id, presentation_sent, last_spoke_to, created_at, updated_at')

      if (error) throw error

      const records = data ?? []
      const total = records.length
      const now = new Date()
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)

      const newThisWeek = records.filter((record) => {
        const created = record.created_at ? new Date(record.created_at) : null
        return created ? created >= weekAgo : false
      }).length

      const presentationSent = records.filter((record) => record.presentation_sent).length

      const overdue = records.filter((record) => {
        if (!record.last_spoke_to) return false
        const lastSpoke = new Date(record.last_spoke_to)
        const diffDays = Math.floor(
          (now.getTime() - lastSpoke.getTime()) / (1000 * 60 * 60 * 24),
        )
        if (record.status === 'Won' || record.status === 'Lost') return false
        return diffDays > DAYS_OVERDUE
      }).length

      const statusCounts = records.reduce<Record<string, number>>((acc, record) => {
        const key = record.status ?? 'Unknown'
        acc[key] = (acc[key] ?? 0) + 1
        return acc
      }, {})

      const repCounts = records.reduce<Record<string, number>>((acc, record) => {
        const key = record.rep_id ?? 'Unassigned'
        acc[key] = (acc[key] ?? 0) + 1
        return acc
      }, {})

      const { data: recent, error: recentError } = await supabase
        .from('crm_records')
        .select('id, customer_name, status, updated_at')
        .order('updated_at', { ascending: false })
        .limit(6)

      if (recentError) throw recentError

      return {
        total,
        newThisWeek,
        presentationSent,
        overdue,
        statusCounts,
        repCounts,
        recent: recent ?? [],
      }
    },
  })
