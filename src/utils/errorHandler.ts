import { useToast } from 'vue-toastification'

export function setupGlobalErrorHandler(): void {
  const toast = useToast()

  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason)
    toast.error('Terjadi kesalahan yang tidak terduga')
  })

  window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error)
    toast.error('Terjadi kesalahan yang tidak terduga')
  })
}
