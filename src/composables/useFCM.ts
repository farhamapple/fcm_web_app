import axios from 'axios'
import type { FcmPayload } from '@/types/transaksi'

const FCM_LEGACY_URL = 'https://fcm.googleapis.com/fcm/send'

export function useFCM() {
  const sendNotification = async (
    serverKey: string,
    payload: FcmPayload
  ): Promise<{ success: boolean; response: unknown; error?: string }> => {
    try {
      const response = await axios.post(FCM_LEGACY_URL, payload, {
        headers: {
          Authorization: `key=${serverKey}`,
          'Content-Type': 'application/json',
        },
      })

      const data = response.data as {
        success?: number
        failure?: number
        results?: { error?: string }[]
      }

      if (data.failure === 1) {
        return {
          success: false,
          response: data,
          error: data.results?.[0]?.error || 'Unknown FCM error',
        }
      }

      return { success: true, response: data }
    } catch (error: unknown) {
      const axiosErr = error as {
        response?: { data?: { error?: string } }
        message?: string
      }
      return {
        success: false,
        response: null,
        error:
          axiosErr.response?.data?.error ||
          axiosErr.message ||
          'Request failed',
      }
    }
  }

  return { sendNotification }
}
