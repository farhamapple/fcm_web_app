import { defineStore } from 'pinia'
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore'
import { db, auth } from '@/config/firebase'
import type { FcmTransaction, SendNotificationForm } from '@/types/transaksi'
import type { FirebaseProject } from '@/types/project'
import type { FcmUser } from '@/types/pengguna'
import { useProjectStore } from './projectStore'
import { usePenggunaStore } from './penggunaStore'
import { useFCM } from '@/composables/useFCM'
import { useToast } from 'vue-toastification'

interface TransaksiState {
  transaksiList: FcmTransaction[]
  selectedTransaksi: FcmTransaction | null
  isLoading: boolean
  isSending: boolean
  error: string | null
}

export const useTransaksiStore = defineStore('transaksi', {
  state: (): TransaksiState => ({
    transaksiList: [],
    selectedTransaksi: null,
    isLoading: false,
    isSending: false,
    error: null,
  }),

  getters: {
    allTransaksi: (state) =>
      [...state.transaksiList].sort((a, b) => {
        const aTime = a.sentAt?.toMillis?.() || 0
        const bTime = b.sentAt?.toMillis?.() || 0
        return bTime - aTime
      }),
    transaksiCount: (state) => state.transaksiList.length,
    successCount: (state) =>
      state.transaksiList.filter((t: FcmTransaction) => t.status === 'success').length,
    failedCount: (state) =>
      state.transaksiList.filter((t: FcmTransaction) => t.status === 'failed').length,
    recentTransaksi(): FcmTransaction[] {
      return this.allTransaksi.slice(0, 5)
    },
  },

  actions: {
    async fetchTransaksi() {
      this.isLoading = true
      this.error = null
      try {
        const uid = auth.currentUser?.uid
        if (!uid) throw new Error('User not authenticated')

        const q = query(
          collection(db, 'fcm_transactions'),
          where('createdBy', '==', uid),
          orderBy('sentAt', 'desc')
        )
        const snapshot = await getDocs(q)
        this.transaksiList = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as FcmTransaction[]
      } catch (error) {
        const toast = useToast()
        this.error = 'Gagal memuat data transaksi'
        toast.error(this.error)
        console.error(error)
      } finally {
        this.isLoading = false
      }
    },

    async sendNotification(form: SendNotificationForm) {
      const toast = useToast()
      this.isSending = true
      this.error = null
      try {
        const uid = auth.currentUser?.uid
        if (!uid) throw new Error('User not authenticated')

        const projectStore = useProjectStore()
        const penggunaStore = usePenggunaStore()

        const project = projectStore.projects.find((p: FirebaseProject) => p.id === form.projectId)
        if (!project) throw new Error('Project tidak ditemukan')

        const pengguna = penggunaStore.penggunaList.find((p: FcmUser) => p.id === form.userId)
        if (!pengguna) throw new Error('Pengguna tidak ditemukan')

        // Build data object from key-value pairs
        const dataObj: Record<string, string> = {}
        form.data
          .filter((d) => d.key.trim() !== '')
          .forEach((d) => {
            dataObj[d.key] = d.value
          })

        // Build FCM payload
        const payload = {
          to: pengguna.fcmToken,
          notification: {
            title: form.title,
            body: form.body,
            ...(form.imageUrl ? { image: form.imageUrl } : {}),
          },
          ...(Object.keys(dataObj).length > 0 ? { data: dataObj } : {}),
        }

        // Send via FCM API
        const { sendNotification: send } = useFCM()
        const result = await send(project.serverKey, payload)

        // Save transaction to Firestore
        await addDoc(collection(db, 'fcm_transactions'), {
          userId: form.userId,
          userName: pengguna.userName,
          projectId: form.projectId,
          projectName: project.projectName,
          fcmToken: pengguna.fcmToken,
          title: form.title,
          body: form.body,
          data: dataObj,
          imageUrl: form.imageUrl || '',
          status: result.success ? 'success' : 'failed',
          response: JSON.stringify(result.response),
          errorMessage: result.error || '',
          sentAt: serverTimestamp(),
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })

        if (result.success) {
          toast.success('Notifikasi berhasil dikirim!')
        } else {
          toast.error(`Gagal mengirim: ${result.error}`)
        }

        await this.fetchTransaksi()
        return result
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Gagal mengirim notifikasi'
        this.error = message
        toast.error(message)
        console.error(error)
        throw error
      } finally {
        this.isSending = false
      }
    },

    async getTransaksiById(id: string) {
      try {
        const docSnap = await getDoc(doc(db, 'fcm_transactions', id))
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as FcmTransaction
        }
        return null
      } catch (error) {
        console.error(error)
        return null
      }
    },

    async deleteTransaksi(id: string) {
      const toast = useToast()
      try {
        await deleteDoc(doc(db, 'fcm_transactions', id))
        toast.success('Transaksi berhasil dihapus')
        await this.fetchTransaksi()
      } catch (error) {
        toast.error('Gagal menghapus transaksi')
        console.error(error)
      }
    },
  },
})
