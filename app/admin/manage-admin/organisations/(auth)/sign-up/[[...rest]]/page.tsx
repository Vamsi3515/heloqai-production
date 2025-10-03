"use client"

import { SignUp } from '@clerk/nextjs'
import { useTheme } from 'next-themes'
import React from 'react'
import { dark } from '@clerk/themes';

const SignUpPage = () => {
  const { theme } = useTheme();

  return (
    <div className="flex items-center justify-center p-4">
      {theme==="dark" ? (
        <SignUp appearance={{
            baseTheme: dark,
            variables: { colorBackground: '#151f36' }
        }} 
        forceRedirectUrl={"/dashboard"}
        />
      ):(
        <SignUp forceRedirectUrl={"/dashboard"} />
      )}
    </div>
  )
}

export default SignUpPage