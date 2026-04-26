'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FINAL_TOPICS } from '@/lib/topics';

export function Sidebar() {
  const pathname = usePathname();
  const [completed, setCompleted] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cs1021c-scores') || '{}');
      setCompleted(saved);
    } catch {}
  }, [pathname]);

  const doneCount = Object.values(completed).filter(s => s >= 80).length;
  const pct = Math.round((doneCount / FINAL_TOPICS.length) * 100);

  return (
    <aside className="w-56 shrink-0 bg-[#13131e] border-r border-[#1e1e2e] flex flex-col h-screen sticky top-0 overflow-y-auto">

      {/* Brand */}
      <div className="px-4 pt-5 pb-4 border-b border-[#1e1e2e]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-[#6d28d9] flex items-center justify-center text-xs font-bold text-white">C</div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">CS1021C</p>
            <p className="text-[#4a4a6a] text-[10px] mt-0.5">Final Exam Prep</p>
          </div>
        </div>
        {/* XP bar */}
        <div className="flex items-center justify-between text-[10px] text-[#4a4a6a] mb-1">
          <span>{doneCount}/{FINAL_TOPICS.length} complete</span>
          <span className="text-[#6d28d9]">{pct}%</span>
        </div>
        <div className="h-1 bg-[#1e1e2e] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #6d28d9, #a855f7)',
            }}
          />
        </div>
      </div>

      {/* Topics */}
      <div className="px-2 py-3 flex-1">
        <p className="px-2 text-[10px] font-semibold text-[#3a3a54] uppercase tracking-widest mb-2">Topics</p>
        {FINAL_TOPICS.map(topic => {
          const active = pathname === `/study/${topic.id}`;
          const score  = completed[topic.id];
          const done   = score >= 80;
          const tried  = score !== undefined && score < 80;

          return (
            <Link
              key={topic.id}
              href={`/study/${topic.id}`}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs mb-0.5 transition-all ${
                active
                  ? 'bg-[#1e1e30] text-white'
                  : 'text-[#6b7280] hover:text-[#c9d1e0] hover:bg-[#18182a]'
              }`}
            >
              {/* Status dot */}
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                done ? 'bg-[#22c55e]' : tried ? 'bg-[#f59e0b]' : active ? 'bg-[#6d28d9]' : 'bg-[#2a2a3e]'
              }`} />

              <span className="truncate flex-1">{topic.title}</span>

              {done && <span className="text-[#22c55e] text-[10px]">✓</span>}
              {tried && !done && <span className="text-[#f59e0b] text-[10px]">{score}%</span>}
            </Link>
          );
        })}
      </div>

      {/* Finals */}
      <div className="px-2 py-3 border-t border-[#1e1e2e]">
        <p className="px-2 text-[10px] font-semibold text-[#3a3a54] uppercase tracking-widest mb-2">Practice Finals</p>
        {(['A', 'B', 'C'] as const).map(v => (
          <Link
            key={v}
            href={`/mock-exam?v=${v}`}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs mb-0.5 transition-all ${
              pathname === '/mock-exam'
                ? 'bg-[#1e1e30] text-white'
                : 'text-[#6b7280] hover:text-[#c9d1e0] hover:bg-[#18182a]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#6d28d9] shrink-0" />
            Final Exam {v}
          </Link>
        ))}
      </div>
    </aside>
  );
}
