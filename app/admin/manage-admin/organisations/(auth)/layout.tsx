import ToggleSwitch from '@/components/ui/ToggleSwitch'
import React, { ReactNode } from 'react'

const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="w-full flex justify-end p-4">
        <ToggleSwitch />
      </div>

      <div className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  )
}

export default AuthLayout