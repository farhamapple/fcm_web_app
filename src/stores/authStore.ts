import { defineStore } from 'pinia'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { auth } from '@/config/firebase'
import type { AuthUser, AuthState, LoginForm, RegisterForm } from '@/types/auth'
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors'
import { useToast } from 'vue-toastification'

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  }),

  getters: {
    currentUser: (state) => state.user,
    userDisplayName: (state) => state.user?.displayName || 'User',
    isLoggedIn: (state) => state.isAuthenticated,
  },

  actions: {
    setUser(user: AuthUser | null) {
      this.user = user
      this.isAuthenticated = !!user
    },

    async register(form: RegisterForm) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          form.email,
          form.password
        )
        await updateProfile(userCredential.user, {
          displayName: form.displayName,
        })
        this.setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: form.displayName,
          photoURL: userCredential.user.photoURL,
        })
        toast.success('Registrasi berhasil! Selamat datang.')
      } catch (error: unknown) {
        const firebaseError = error as { code?: string }
        const message = getFirebaseErrorMessage(firebaseError.code || '')
        this.error = message
        toast.error(message)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async login(form: LoginForm) {
      const toast = useToast()
      this.isLoading = true
      this.error = null
      try {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          form.email,
          form.password
        )
        this.setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          photoURL: userCredential.user.photoURL,
        })
        toast.success('Login berhasil!')
      } catch (error: unknown) {
        const firebaseError = error as { code?: string }
        const message = getFirebaseErrorMessage(firebaseError.code || '')
        this.error = message
        toast.error(message)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      const toast = useToast()
      try {
        await signOut(auth)
        this.setUser(null)
        toast.success('Berhasil logout')
      } catch (error: unknown) {
        const firebaseError = error as { code?: string }
        const message = getFirebaseErrorMessage(firebaseError.code || '')
        toast.error(message)
        throw error
      }
    },

    initAuthListener() {
      return new Promise<void>((resolve) => {
        onAuthStateChanged(auth, (user) => {
          if (user) {
            this.setUser({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
            })
          } else {
            this.setUser(null)
          }
          this.isLoading = false
          resolve()
        })
      })
    },
  },
})
