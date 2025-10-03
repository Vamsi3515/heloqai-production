import React from 'react'
import { useTheme } from 'next-themes';

const ThemeProviderClient = ({ children }:any) => {
  const { theme } = useTheme();

  return (
    <div className={theme === 'dark' ? 'dark' : 'light'}>
      {children}
    </div>
  )
}

export default ThemeProviderClient;