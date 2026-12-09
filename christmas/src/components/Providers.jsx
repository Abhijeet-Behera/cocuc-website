'use client'

import { AuthProvider } from '@/components/AuthContext'
import BurgundyBackdrop from './BurgundyBackdrop'

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <BurgundyBackdrop />
      {children}
    </AuthProvider>
  )
}

