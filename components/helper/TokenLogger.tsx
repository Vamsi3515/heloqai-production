'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'

const TokenLogger = () => {
  const { getToken, userId } = useAuth()

  useEffect(() => {
    const fetchToken = async () => {
      const token = await getToken()
      console.log("Clerk JWT Token:", token);
      console.log("Clerk UserId Token:", userId);
    }

    fetchToken()
  }, [getToken])

  return <div>Check console for JWT token</div>
}

export default TokenLogger