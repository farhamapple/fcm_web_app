import type { Timestamp } from 'firebase/firestore'

export interface FcmTransaction {
  id: string
  userId: string
  userName: string
  projectId: string
  projectName: string
  fcmToken: string
  title: string
  body: string
  data: Record<string, string>
  imageUrl: string
  status: 'success' | 'failed'
  response: string
  errorMessage: string
  sentAt: Timestamp | null
  createdBy: string
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
}

export interface SendNotificationForm {
  projectId: string
  userId: string
  title: string
  body: string
  imageUrl: string
  data: { key: string; value: string }[]
}

export interface FcmPayload {
  to: string
  notification: {
    title: string
    body: string
    image?: string
  }
  data?: Record<string, string>
}

export interface TransactionFilter {
  projectId: string
  status: string
  dateFrom: string
  dateTo: string
}
