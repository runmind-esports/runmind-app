export type PortalRole = 'admin' | 'trainer'

export interface PortalAccount {
  id: string
  email: string
  role: PortalRole
  createdAt: string
  updatedAt: string
}

export interface CreatePortalAccountInput {
  email: string
  role: PortalRole
  password: string
}

export interface UpdatePortalAccountInput {
  id: string
  email: string
  role: PortalRole
  password?: string
}
