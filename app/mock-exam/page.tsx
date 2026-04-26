'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FINAL_TOPICS } from '@/lib/topics';

/* ── Types ─────────────────────────────────────────────────── */
interface Explanation { correct: string; A: string; B: string; C: string; D: string }
interface Question {
  id: number; topic: string; type?: string;
  question: string; code: string | null;
  options: { A: string; B: string; C: string; D: string };
  correct: string;
  explanation: Explanation | string;
}
type Phase = 'pick' | 'loading' | 'taking' | 'done';
type Answer = { q: number; selected: string; correct: boolean; topic: string };

const VARIANTS = {
  A: { label: 'Final Exam A', focus: 'Terminology & definitions (Q1–Q4 per topic)',  color: '#6d28d9' },
  B: { label: 'Final Exam B', focus: 'Code tracing & off-by-one (Q5–Q9 per topic)',  color: '#0891b2' },
  C: { label: 'Final Exam C', focus: 'Edge cases & tricky traps (Q10–Q15 per topic)', color: '#059669' },
} as const;
type Variant = keyof typeof VARIANTS;

/* ── Helpers ────────────────────────────────────────────────── */
function getExpl(exp: Explanation | string, key: 'correct'|'A'|'B'|'C'|'D') {
  return typeof exp === 'string' ? exp : exp[key] ?? '';
}
function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="bg-[#0d0d18] border border-[#1e1e2e] rounded-lg p-4 text-sm mono text-[#a9b1d6] overflow-x-auto my-3 whitespace-pre-wrap leading-relaxed">
      {code}
    </pre>
  );
}

/* ── Main inner component (uses useSearchParams) ────────────── */
function MockExamInner() {
  const searchParams = useSearchParams();
  const initVariant  = (searchParams.get('v') as Variant) || null;

  const [phase, setPhase]       = useState<Phase>(initVariant ? 'pick' : 'pick');
  const [variant, setVariant]   = useState<Variant | null>(initVariant);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers]   = useState<Answer[]>([]);
  const [error, setError]       = useState<string | null>(null);

  // Auto-start if variant is in URL
  useEffect(() => {
    if (initVariant && phase === 'pick') {
      setVariant(initVariant);
    }
  }, [initVariant, phase]);

  async function startExam(v: Variant) {
    setVariant(v);
    setPhase('loading');
    setError(null);
    try {
      const topicIds = ['classes','classes-ii','copying-objects','strings',
                        'sets-sudoku','vector','backtracking','stl-set'];
      // Each variant draws from a different slice of each topic's 15 questions
      const ranges: Record<Variant, [number, number]> = {
        A: [0,  4],   // Q1–Q4   — terminology & definitions
        B: [4,  9],   // Q5–Q9   — code tracing & off-by-one
        C: [9, 15],   // Q10–Q15 — edge cases & harder traps
      };
      const [start, end] = ranges[v];

      const responses = await Promise.all(
        topicIds.map(id => fetch(`/data/topics/${id}.json`))
      );
      if (responses.some(r => !r.ok)) throw new Error('Failed to load one or more topic files');
      const allData = await Promise.all(responses.map(r => r.json()));

      const pool: Question[] = [];
      for (const topicData of allData) {
        const slice = (topicData.questions as Question[]).slice(start, end);
        for (const q of slice) pool.push({ ...q, topic: topicData.title });
      }

      // Deterministic pseudo-shuffle based on variant so results are reproducible
      const seed = v.charCodeAt(0);
      const shuffled = [...pool].sort((a, b) => {
        const ha = (a.id * seed * 1103515245) & 0x7fffffff;
        const hb = (b.id * seed * 1103515245 + 12345) & 0x7fffffff;
        return ha - hb;
      }).slice(0, 30);

      setQuestions(shuffled);
      setCurrentQ(0); setSelected(null); setAnswers([]);
      setPhase('taking');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load exam');
      setPhase('pick');
    }
  }

  function handleSelect(opt: string) {
    if (selected) return;
    setSelected(opt);
    setAnswers(prev => [...prev, {
      q: currentQ, selected: opt,
      correct: opt === questions[currentQ].correct,
      topic: questions[currentQ].topic,
    }]);
  }

  function handleNext() {
    if (currentQ < questions.length - 1) { setCurrentQ(p => p + 1); setSelected(null); }
    else setPhase('done');
  }

  const score = answers.filter(a => a.correct).length;
  const pct   = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const q     = questions[currentQ];

  /* ── PICK VARIANT ── */
  if (phase === 'pick') {
    return (
      <div className="p-8 max-w-3xl">
        <div className="flex items-center gap-2 text-xs text-[#3a3a54] mb-7">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <span className="text-[#9ca3af]">Predicted Finals</span>
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">Choose Your Exam</h2>
        <p className="text-[#6b7280] text-sm mb-8">
          3 variants · 30 questions each · All generated from your quiz keys in Prof. Cheng's style
        </p>

        {error && (
          <div className="bg-[#ef4444]/10 border border-[#ef4444]/20 rounded-xl p-3 mb-6 text-sm text-[#fca5a5]">{error}</div>
        )}

        <div className="grid grid-cols-3 gap-4 mb-8">
          {(Object.entries(VARIANTS) as [Variant, typeof VARIANTS[Variant]][]).map(([id, v]) => (
            <button
              key={id}
              onClick={() => startExam(id)}
              className="group text-left bg-[#13131e] border border-[#1e1e2e] hover:border-[#6d28d9]/50 rounded-2xl p-5 transition-all hover:bg-[#16162a]"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl font-bold mb-4"
                style={{ backgroundColor: `${v.color}18`, color: v.color }}>
                {id}
              </div>
              <p className="text-white font-semibold mb-1">{v.label}</p>
              <p className="text-[#4a4a6a] text-xs mb-4 leading-relaxed">{v.focus}</p>
              <p className="text-xs text-[#3a3a54]">30 questions · All 8 topics</p>
              <p className="text-[#6d28d9] text-xs mt-2 group-hover:text-[#a78bfa] transition-colors">Start →</p>
            </button>
          ))}
        </div>

        <div className="bg-[#13131e] border border-[#1e1e2e] rounded-xl p-4 text-xs text-[#4a4a6a]">
          <p className="font-semibold text-[#6b7280] mb-1.5">Expected question distribution</p>
          <div className="grid grid-cols-2 gap-1">
            {FINAL_TOPICS.map(t => (
              <div key={t.id} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.color }} />
                <span>{t.title}: ~{t.predictedQuestions} Qs</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ── LOADING ── */
  if (phase === 'loading') {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="relative w-10 h-10">
          <div className="w-10 h-10 border-2 border-[#1e1e2e] rounded-full" />
          <div className="w-10 h-10 border-2 border-[#6d28d9] border-t-transparent rounded-full animate-spin absolute inset-0" />
        </div>
        <div className="text-center">
          <p className="text-white font-medium">Loading {variant && VARIANTS[variant].label}...</p>
          <p className="text-[#3a3a54] text-xs mt-1">30 questions from all 8 topics · pre-baked from quiz keys</p>
        </div>
      </div>
    );
  }

  /* ── TAKING ── */
  if (phase === 'taking' && q) {
    const opts = ['A','B','C','D'] as const;
    function optState(opt: string): 'idle'|'correct'|'wrong'|'missed' {
      if (!selected) return 'idle';
      if (opt === q.correct) return selected === opt ? 'correct' : 'missed';
      if (opt === selected) return 'wrong';
      return 'idle';
    }
    const dotColor = { idle:'bg-[#2a2a3e]', correct:'bg-[#22c55e]', wrong:'bg-[#ef4444]', missed:'bg-[#22c55e]' };
    const btnStyle = {
      idle:  'border-[#1e1e2e] hover:border-[#6d28d9]/50 hover:bg-[#16162a] cursor-pointer text-[#9ca3af]',
      correct:'border-[#22c55e]/60 bg-[#22c55e]/8 text-white',
      wrong: 'border-[#ef4444]/60 bg-[#ef4444]/8 text-[#fca5a5]',
      missed:'border-[#22c55e]/40 bg-[#22c55e]/5 text-[#86efac]',
    };

    return (
      <div className="p-8 max-w-2xl">
        {/* Progress */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300"
              style={{ width: `${(currentQ / questions.length) * 100}%`, background: 'linear-gradient(90deg,#6d28d9,#a855f7)' }} />
          </div>
          <span className="text-xs text-[#4a4a6a] shrink-0">{currentQ}/{questions.length}</span>
          <span className="text-xs text-[#22c55e] font-medium shrink-0">{score} ✓</span>
        </div>

        <div className="bg-[#13131e] border border-[#1e1e2e] rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] font-semibold text-[#6d28d9] uppercase tracking-widest">Q{currentQ + 1}</span>
            <span className="text-[10px] px-2 py-0.5 bg-[#1e1e2e] rounded-full text-[#4a4a6a]">{q.topic}</span>
          </div>

          <p className="text-white leading-relaxed mb-1">{q.question}</p>
          {q.code && <CodeBlock code={q.code} />}

          <div className="flex flex-col gap-2 mt-4">
            {opts.map(opt => {
              const st = optState(opt);
              return (
                <button key={opt} onClick={() => !selected && handleSelect(opt)} disabled={!!selected && st === 'idle'}
                  className={`flex items-start gap-3 w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${btnStyle[st]}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 text-white ${dotColor[st]}`}>{opt}</span>
                  <span className="leading-relaxed">{q.options[opt]}</span>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className={`mt-4 rounded-xl border p-4 text-sm ${
              selected === q.correct ? 'border-[#22c55e]/30 bg-[#22c55e]/5' : 'border-[#ef4444]/30 bg-[#ef4444]/5'
            }`}>
              <p className="font-semibold text-white mb-2">
                {selected === q.correct ? '✓ Correct!' : `✗ Incorrect — answer is ${q.correct}`}
              </p>
              <p className="text-[#86efac] text-xs mb-2">✅ {getExpl(q.explanation, 'correct')}</p>
              {opts.filter(o => o !== q.correct).map(o => (
                <p key={o} className="text-[#9ca3af] text-xs">
                  <span className="text-[#ef4444] font-semibold">{o}:</span> {getExpl(q.explanation, o)}
                </p>
              ))}
            </div>
          )}

          {selected && (
            <button onClick={handleNext}
              className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold bg-[#6d28d9] hover:bg-[#7c3aed] text-white transition-colors">
              {currentQ === questions.length - 1 ? 'See Final Score →' : 'Next Question →'}
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ── DONE ── */
  if (phase === 'done') {
    // Breakdown by topic
    const byTopic = FINAL_TOPICS.map(t => {
      const qs      = answers.filter(a => a.topic === t.title);
      const correct = qs.filter(a => a.correct).length;
      return { ...t, correct, total: qs.length };
    }).filter(t => t.total > 0);

    const otherTopics = (['A','B','C'] as Variant[]).filter(v => v !== variant);

    return (
      <div className="p-8 max-w-2xl">
        {/* Hero */}
        <div className={`rounded-2xl border p-6 mb-6 text-center ${pct >= 80 ? 'border-[#22c55e]/30 bg-[#22c55e]/5' : 'border-[#f59e0b]/30 bg-[#f59e0b]/5'}`}>
          <p className="text-xs font-semibold text-[#4a4a6a] mb-1">{variant && VARIANTS[variant].label}</p>
          <div className="text-6xl font-bold text-white mb-1">{pct}%</div>
          <p className="text-[#9ca3af] text-sm">{score} / {questions.length} correct</p>
          <p className={`text-sm font-semibold mt-3 ${pct >= 80 ? 'text-[#22c55e]' : 'text-[#f59e0b]'}`}>
            {pct >= 80 ? '✓ Exam-ready!' : 'Keep studying — target 80%+'}
          </p>
        </div>

        {/* Topic breakdown */}
        <div className="bg-[#13131e] border border-[#1e1e2e] rounded-xl p-5 mb-6">
          <p className="text-[10px] font-semibold text-[#3a3a54] uppercase tracking-widest mb-4">Score by Topic</p>
          <div className="flex flex-col gap-3">
            {byTopic.map(t => {
              const tp = t.total ? Math.round((t.correct / t.total) * 100) : 0;
              const barColor = tp >= 80 ? '#22c55e' : tp >= 60 ? '#f59e0b' : '#ef4444';
              return (
                <div key={t.id} className="flex items-center gap-3">
                  <span className="text-xs text-[#6b7280] w-28 truncate">{t.title}</span>
                  <div className="flex-1 h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${tp}%`, backgroundColor: barColor }} />
                  </div>
                  <span className="text-xs text-white w-20 text-right">{t.correct}/{t.total} ({tp}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mb-4">
          <button onClick={() => setPhase('pick')}
            className="flex-1 py-2.5 border border-[#1e1e2e] hover:border-[#6d28d9]/40 text-[#6b7280] hover:text-white rounded-xl text-sm font-medium transition-colors">
            Try another variant
          </button>
          <Link href="/" className="flex-1 py-2.5 bg-[#6d28d9] hover:bg-[#7c3aed] text-white rounded-xl text-sm font-semibold text-center transition-colors">
            Back to Topics
          </Link>
        </div>
        <div className="flex gap-2">
          {otherTopics.map(v => (
            <button key={v} onClick={() => startExam(v)}
              className="flex-1 py-2 border border-[#1e1e2e] hover:border-[#6d28d9]/30 text-[#4a4a6a] hover:text-[#9ca3af] rounded-xl text-xs transition-colors">
              Take Exam {v}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

/* ── Export with Suspense (required for useSearchParams) ──── */
export default function MockExamPage() {
  return (
    <Suspense fallback={
      <div className="p-8 flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#6d28d9] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <MockExamInner />
    </Suspense>
  );
}
