import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'
import type { Rep } from '../types/db'

const repsKey = (includeInactive: boolean) => ['reps', { includeInactive }]

const fetchReps = async (includeInactive: boolean) => {
  let query = supabase.from('reps').select('*').order('name')
  if (!includeInactive) {
    query = query.eq('active', true)
  }
  const { data, error } = await query
  if (error) throw error
  return data as Rep[]
}

export const useReps = (includeInactive = false) =>
  useQuery({ queryKey: repsKey(includeInactive), queryFn: () => fetchReps(includeInactive) })

export const useCreateRep = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from('reps')
        .insert({ name })
        .select('*')
        .single()
      if (error) throw error
      return data as Rep
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['reps'] })
    },
  })
}

export const useUpdateRep = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (rep: Partial<Rep> & { id: string }) => {
      const { data, error } = await supabase
        .from('reps')
        .update(rep)
        .eq('id', rep.id)
        .select('*')
        .single()
      if (error) throw error
      return data as Rep
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['reps'] })
    },
  })
}

export const useDeleteRep = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('reps').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['reps'] })
    },
  })
}
