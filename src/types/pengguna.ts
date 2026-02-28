import type { Timestamp } from 'firebase/firestore'

export interface FcmUser {
  id: string
  projectId: string
  projectName: string
  userName: string
  fcmToken: string
  deviceInfo: string
  isActive: boolean
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
  createdBy: string
}

export interface FcmUserForm {
  projectId: string
  userName: string
  fcmToken: string
  deviceInfo: string
}
