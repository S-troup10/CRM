export type Role = 'admin' | 'rep'

export type Status = 'New' | 'In Progress' | 'Won' | 'Lost'

export interface Profile {
  id: string
  full_name: string | null
  role: Role
  created_at: string
}

export interface Rep {
  id: string
  name: string
  active: boolean
  created_at: string
}

export interface Product {
  id: string
  name: string
  active: boolean
  created_at: string
}

export interface CrmRecord {
  id: string
  owner_id: string
  customer_name: string
  business_name: string | null
  rep_id: string | null
  contact_number: string | null
  last_spoke_to: string | null
  presentation_sent: boolean
  presentation_sent_at: string | null
  status: Status
  notes: string | null
  next_follow_up_at: string | null
  created_at: string
  updated_at: string
}

export interface CrmRecordProduct {
  record_id: string
  product_id: string
}

export interface CrmRecordWithRelations extends CrmRecord {
  reps?: { name: string | null } | null
  crm_record_products?: Array<{
    product_id: string
    products?: { name: string | null } | null
  }>
}
