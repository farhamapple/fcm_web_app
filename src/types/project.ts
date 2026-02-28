import type { Timestamp } from 'firebase/firestore'

export interface FirebaseProjectConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

export interface FirebaseProject {
  id: string
  projectName: string
  firebaseConfig: FirebaseProjectConfig
  serverKey: string
  description: string
  isActive: boolean
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
  createdBy: string
}

export interface FirebaseProjectForm {
  projectName: string
  description: string
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
  serverKey: string
}
