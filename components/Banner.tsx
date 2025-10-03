import { BannerProps } from '@/types';
import { Button } from '@heroui/react'
import React from 'react'

const Banner: React.FC<BannerProps> = ({ onCreateInterviewClick, loading }) => {
  return (
    <div className="w-full">
        <div
            className="flex flex-row items-center justify-between rounded-2xl px-6 sm:px-8 md:px-16  max-sm:py-8 bg-gradient-to-r from-[var(--gradient-start)] to-[var(--gradient-end)] text-white h-auto"
        >
            {/* Left Text Section */}
            <div className="flex-1 min-w-0">
            <h2 className="text-lg max-sm:text-2xl sm:text-2xl md:text-2xl lg:text-3xl font-semibold leading-snug">
                Crack Interview with AI-Powered Practice & Feedback
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium dark:text-gray-400">
                Practice More. Crack More.
            </p>
            <Button
                variant="solid"
                className="mt-8 bg-[#E5E7EB] dark:bg-[#5533a5] dark:hover:bg-[#7c51b1] text-black dark:text-white px-10 max-sm:w-full"
                onClick={onCreateInterviewClick}
                disabled={loading}
            >
                Create Interview
            </Button>
            </div>

            {/* Right Image Section */}
            <div className="flex-shrink-0 ml-4 max-sm:hidden">
            <img
                src="/robot_interview.png"
                alt="AI powered interview robot"
                className="w-90 h-auto sm:w-70"
            />
            </div>
        </div>
    </div>
  )
}

export default Banner;