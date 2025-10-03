"use client"

import { SignIn } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
import { useTheme } from 'next-themes';
import React from 'react'

const SignInPage = () => {
  const { theme } = useTheme();

  return (
    <div className="flex items-center justify-center p-4">
      {theme==="dark" ? (
        <SignIn appearance={{
            baseTheme: dark,
            variables: { colorBackground: '#151f36' }
        }}
        forceRedirectUrl={"/dashboard"} 
        />
      ):(
        <SignIn forceRedirectUrl={"/dashboard"}/>
      )}
    </div>
  )
}

export default SignInPage