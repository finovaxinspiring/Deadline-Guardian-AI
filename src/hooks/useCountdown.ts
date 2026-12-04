import { useState, useEffect } from 'react';
import { CountdownInfo } from '@/types';
import { formatCountdown } from '@/utils/displayHelpers';

export function useCountdown(deadline: string): CountdownInfo {
  const [info, setInfo] = useState<CountdownInfo>(() => formatCountdown(deadline));

  useEffect(() => {
    setInfo(formatCountdown(deadline));
    const interval = setInterval(() => {
      setInfo(formatCountdown(deadline));
    }, 60_000); // Update every minute
    return () => clearInterval(interval);
  }, [deadline]);

  return info;
}
