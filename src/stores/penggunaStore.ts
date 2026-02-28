import { defineStore } from 'pinia'
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore'
import { db, auth } from '@/config/firebase'
import type { FcmUser, FcmUserForm } from '@/types/pengguna'
import type { FirebaseProject } from '@/types/project'
import { useProjectStore } from './projectStore'
import { useToast } from 'vue-toastification'

interface PenggunaState {
  penggunaList: FcmUser[]
  selectedPengguna: FcmUser | null
  isLoading: boolean
  error: string | null
}

export const usePenggunaStore = defineStore('pengguna', {
  state: (): PenggunaState => ({
    penggunaList: [],
    selectedPengguna: null,
    isLoading: false,
    error: null,
  }),

  getters: {
    allPengguna: (state) =>
      [...state.penggunaList].sort((a, b) =>
        a.userName.localeCompare(b.userName)
      ),
    penggunaCount: (state) => state.penggunaList.length,
    activePengguna: (state) =>
      state.penggunaList.filter((p: FcmUser) => p.isActive),
    penggunaOptions: (state) =>
      state.penggunaList
        .filter((p: FcmUser) => p.isActive)
        .map((p: FcmUser) => ({
          label: `${p.userName} (${p.projectName})`,
          value: p.id,
        })),
  },

  actions: {
    penggunaByProject(projectId: string) {
      return this.penggunaList.filter((p: FcmUser) => p.projectId === projectId)
    },

    async fetchPengguna() {
      this.isLoading = true
      this.error = null
      try {
        const uid = auth.currentUser?.uid
        if (!uid) throw new Error('User not authenticated')

        const q = query(
          collection(db, 'fcm_users'),
          where('createdBy', '==', uid)
        )
        const snapshot = await getDocs(q)
        this.penggunaList = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as FcmUser[]
      } catch (error) {
        const toast = useToast()
        this.error = 'Gagal memuat data pengguna'
        toast.error(this.error)
        console.error(error)
      } finally {
        this.isLoading = false
      }
    },

    async addPengguna(form: FcmUserForm) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        const uid = auth.currentUser?.uid
        if (!uid) throw new Error('User not authenticated')

        const projectStore = useProjectStore()
        const project = projectStore.projects.find((p: FirebaseProject) => p.id === form.projectId)
        const projectName = project?.projectName || ''

        const docData = {
          projectId: form.projectId,
          projectName,
          userName: form.userName,
          fcmToken: form.fcmToken,
          deviceInfo: form.deviceInfo || '',
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: uid,
        }

        await addDoc(collection(db, 'fcm_users'), docData)
        toast.success('Pengguna berhasil ditambahkan')
        await this.fetchPengguna()
      } catch (error) {
        this.error = 'Gagal menambahkan pengguna'
        toast.error(this.error)
        console.error(error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async updatePengguna(id: string, form: FcmUserForm) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        const projectStore = useProjectStore()
        const project = projectStore.projects.find((p: FirebaseProject) => p.id === form.projectId)
        const projectName = project?.projectName || ''

        const docRef = doc(db, 'fcm_users', id)
        await updateDoc(docRef, {
          projectId: form.projectId,
          projectName,
          userName: form.userName,
          fcmToken: form.fcmToken,
          deviceInfo: form.deviceInfo || '',
          updatedAt: serverTimestamp(),
        })
        toast.success('Pengguna berhasil diperbarui')
        await this.fetchPengguna()
      } catch (error) {
        this.error = 'Gagal memperbarui pengguna'
        toast.error(this.error)
        console.error(error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async deletePengguna(id: string) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        await deleteDoc(doc(db, 'fcm_users', id))
        toast.success('Pengguna berhasil dihapus')
        await this.fetchPengguna()
      } catch (error) {
        this.error = 'Gagal menghapus pengguna'
        toast.error(this.error)
        console.error(error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async togglePenggunaStatus(id: string) {
      const toast = useToast()
      try {
        const pengguna = this.penggunaList.find((p: FcmUser) => p.id === id)
        if (!pengguna) return

        const docRef = doc(db, 'fcm_users', id)
        await updateDoc(docRef, {
          isActive: !pengguna.isActive,
          updatedAt: serverTimestamp(),
        })
        toast.success(
          pengguna.isActive ? 'Pengguna dinonaktifkan' : 'Pengguna diaktifkan'
        )
        await this.fetchPengguna()
      } catch (error) {
        toast.error('Gagal mengubah status pengguna')
        console.error(error)
      }
    },

    async getPenggunaById(id: string) {
      try {
        const docSnap = await getDoc(doc(db, 'fcm_users', id))
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as FcmUser
        }
        return null
      } catch (error) {
        console.error(error)
        return null
      }
    },
  },
})
