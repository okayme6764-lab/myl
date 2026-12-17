import { useEffect, useState } from 'react';
import { formatCountdown } from '../utils/airdropLogic';

interface CountdownTimerProps {
  targetTimestampMs: number;
}

export function CountdownTimer({ targetTimestampMs }: CountdownTimerProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { days, hours, minutes, seconds, expired } = formatCountdown(targetTimestampMs, nowMs);

  const units = [
    { label: 'Days', value: days },
    { label: 'Hours', value: hours },
    { label: 'Mins', value: minutes },
    { label: 'Secs', value: seconds },
  ];

  return (
    <div aria-label="Airdrop claim window countdown" className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Claim Window Closes In</span>
        <span>{expired ? 'Distribution Closed' : 'Live Distribution Timer'}</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-xl border border-white/[0.08] bg-[#11151E] px-3 py-2.5 text-center"
          >
            <div className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
              {String(unit.value).padStart(2, '0')}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-400">{unit.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
