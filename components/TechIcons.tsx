'use client';

import { cn, getTechLogos } from '@/lib/utils'
import { TechIconProps } from '@/types';
import Image from 'next/image';
import React, { useEffect, useState } from 'react'

const TechIcons = ({ techStack }: TechIconProps) => {
  const [techIcons, setTechIcons] = useState<{ tech: string; url: string }[]>([])

  useEffect(() => {
    const fetchIcons = async () => {
      const icons = await getTechLogos(techStack)
      setTechIcons(icons)
    }

    fetchIcons()
  }, [techStack])

  return (
    <div className='flex flex-row'>
      {techIcons.map(({ tech, url }, index) => (
        <div key={index} className={cn("relative group bg-gray-100 dark:bg-gray-300 border-gray-400 border-1 rounded-full p-2 flex-center", techIcons.length>=4 && '-ml-3')}>
          <span className='tech-tooltip'>{tech}</span>
          <img
            src={url}
            alt={tech}
            className="size-5"
            width={150}
            height={150}
            onError={(e) => {
              e.currentTarget.src = "/default.jpg";
            }}
          />
        </div>
      ))}
    </div>
  )
}

export default TechIcons;