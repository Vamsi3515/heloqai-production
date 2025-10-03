'use client';

import { useState, useEffect } from 'react';

type DeviceType = 'mobile' | 'desktop';

export const useDeviceType = (): DeviceType => {
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop');

  useEffect(() => {
    const checkDeviceType = () => {
      // A common regex to check for mobile/tablet user agents
      if (
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        )
      ) {
        setDeviceType('mobile');
      } else {
        setDeviceType('desktop');
      }
    };

    // Run the check on initial mount
    checkDeviceType();
  }, []);

  return deviceType;
};