import React from 'react'

const DotLoader = ({ text }: { text: string }) => {
  return (
    <div className='flex flex-col justify-center items-center gap-3'>
        <span className='text-black dark:text-white'>{text}</span>
        <div className="flex  space-x-2 justify-center items-center dark:invert">
          <div className='h-3 w-3 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]'></div>
          <div className='h-3 w-3 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]'></div>
          <div className='h-3 w-3 bg-blue-600 rounded-full animate-bounce'></div>
        </div>
    </div>
  )
}

export default DotLoader