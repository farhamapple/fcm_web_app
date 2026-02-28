export function getFirebaseErrorMessage(errorCode: string): string {
  const errorMessages: Record<string, string> = {
    'auth/email-already-in-use': 'Email sudah terdaftar',
    'auth/wrong-password': 'Password salah',
    'auth/user-not-found': 'Akun tidak ditemukan',
    'auth/weak-password': 'Password terlalu lemah (minimal 6 karakter)',
    'auth/invalid-email': 'Format email tidak valid',
    'auth/invalid-credential': 'Email atau password salah',
    'auth/too-many-requests': 'Terlalu banyak percobaan, coba lagi nanti',
    'auth/network-request-failed': 'Koneksi jaringan bermasalah',
    'permission-denied': 'Anda tidak memiliki akses',
  }
  return errorMessages[errorCode] || 'Terjadi kesalahan, silakan coba lagi'
}
