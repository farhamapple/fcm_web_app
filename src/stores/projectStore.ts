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
import type { FirebaseProject, FirebaseProjectForm } from '@/types/project'
import { useToast } from 'vue-toastification'

interface ProjectState {
  projects: FirebaseProject[]
  selectedProject: FirebaseProject | null
  isLoading: boolean
  error: string | null
}

export const useProjectStore = defineStore('project', {
  state: (): ProjectState => ({
    projects: [],
    selectedProject: null,
    isLoading: false,
    error: null,
  }),

  getters: {
    projectList: (state) =>
      [...state.projects].sort((a, b) =>
        a.projectName.localeCompare(b.projectName)
      ),
    projectCount: (state) => state.projects.length,
    activeProjects: (state) =>
      state.projects.filter((p: FirebaseProject) => p.isActive),
    projectOptions: (state) =>
      state.projects
        .filter((p: FirebaseProject) => p.isActive)
        .map((p: FirebaseProject) => ({
          label: p.projectName,
          value: p.id,
        })),
  },

  actions: {
    async fetchProjects() {
      this.isLoading = true
      this.error = null
      try {
        const uid = auth.currentUser?.uid
        if (!uid) throw new Error('User not authenticated')

        const q = query(
          collection(db, 'firebase_projects'),
          where('createdBy', '==', uid)
        )
        const snapshot = await getDocs(q)
        this.projects = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as FirebaseProject[]
      } catch (error) {
        const toast = useToast()
        this.error = 'Gagal memuat data project'
        toast.error(this.error)
        console.error(error)
      } finally {
        this.isLoading = false
      }
    },

    async addProject(form: FirebaseProjectForm) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        const uid = auth.currentUser?.uid
        if (!uid) throw new Error('User not authenticated')

        const docData = {
          projectName: form.projectName,
          description: form.description,
          firebaseConfig: {
            apiKey: form.apiKey,
            authDomain: form.authDomain,
            projectId: form.projectId,
            storageBucket: form.storageBucket,
            messagingSenderId: form.messagingSenderId,
            appId: form.appId,
          },
          serverKey: form.serverKey,
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: uid,
        }

        await addDoc(collection(db, 'firebase_projects'), docData)
        toast.success('Project berhasil ditambahkan')
        await this.fetchProjects()
      } catch (error) {
        this.error = 'Gagal menambahkan project'
        toast.error(this.error)
        console.error(error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async updateProject(id: string, form: FirebaseProjectForm) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        const docRef = doc(db, 'firebase_projects', id)
        await updateDoc(docRef, {
          projectName: form.projectName,
          description: form.description,
          firebaseConfig: {
            apiKey: form.apiKey,
            authDomain: form.authDomain,
            projectId: form.projectId,
            storageBucket: form.storageBucket,
            messagingSenderId: form.messagingSenderId,
            appId: form.appId,
          },
          serverKey: form.serverKey,
          updatedAt: serverTimestamp(),
        })
        toast.success('Project berhasil diperbarui')
        await this.fetchProjects()
      } catch (error) {
        this.error = 'Gagal memperbarui project'
        toast.error(this.error)
        console.error(error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async deleteProject(id: string) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        await deleteDoc(doc(db, 'firebase_projects', id))
        toast.success('Project berhasil dihapus')
        await this.fetchProjects()
      } catch (error) {
        this.error = 'Gagal menghapus project'
        toast.error(this.error)
        console.error(error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async getProjectById(id: string) {
      try {
        const docSnap = await getDoc(doc(db, 'firebase_projects', id))
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as FirebaseProject
        }
        return null
      } catch (error) {
        console.error(error)
        return null
      }
    },

    async toggleProjectStatus(id: string) {
      const toast = useToast()
      try {
        const project = this.projects.find((p: FirebaseProject) => p.id === id)
        if (!project) return

        const docRef = doc(db, 'firebase_projects', id)
        await updateDoc(docRef, {
          isActive: !project.isActive,
          updatedAt: serverTimestamp(),
        })
        toast.success(
          project.isActive ? 'Project dinonaktifkan' : 'Project diaktifkan'
        )
        await this.fetchProjects()
      } catch (error) {
        toast.error('Gagal mengubah status project')
        console.error(error)
      }
    },
  },
})
