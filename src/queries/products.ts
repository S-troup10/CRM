import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabaseClient'
import type { Product } from '../types/db'

const productsKey = (includeInactive: boolean) => ['products', { includeInactive }]

const fetchProducts = async (includeInactive: boolean) => {
  let query = supabase.from('products').select('*').order('name')
  if (!includeInactive) {
    query = query.eq('active', true)
  }
  const { data, error } = await query
  if (error) throw error
  return data as Product[]
}

export const useProducts = (includeInactive = false) =>
  useQuery({
    queryKey: productsKey(includeInactive),
    queryFn: () => fetchProducts(includeInactive),
  })

export const useCreateProduct = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from('products')
        .insert({ name })
        .select('*')
        .single()
      if (error) throw error
      return data as Product
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export const useUpdateProduct = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (product: Partial<Product> & { id: string }) => {
      const { data, error } = await supabase
        .from('products')
        .update(product)
        .eq('id', product.id)
        .select('*')
        .single()
      if (error) throw error
      return data as Product
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export const useDeleteProduct = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
      return id
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['products'] })
    },
  })
}
