'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { FINAL_TOPICS, Topic } from '@/lib/topics';

/* ── Types ─────────────────────────────────────────────────── */
interface Explanation { correct: string; A: string; B: string; C: string; D: string }
interface Question {
  id: number;
  type: string;
  question: string;
  code: string | null;
  options: { A: string; B: string; C: string; D: string };
  correct: string;
  explanation: Explanation | string;
}
type Phase = 'intro' | 'loading' | 'quizzing' | 'done';
type Answer = { q: number; selected: string; correct: boolean };

/* ── Helpers ────────────────────────────────────────────────── */
function getExplanation(exp: Explanation | string, key: 'correct' | 'A' | 'B' | 'C' | 'D'): string {
  if (typeof exp === 'string') return exp;
  return exp[key] ?? '';
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="bg-[#0d0d18] border border-[#1e1e2e] rounded-lg p-4 text-sm mono text-[#a9b1d6] overflow-x-auto my-3 whitespace-pre-wrap leading-relaxed">
      {code}
    </pre>
  );
}

/* ── Progress bar ───────────────────────────────────────────── */
function ProgressBar({ current, total, score }: { current: number; total: number; score: number }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="flex-1 h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${(current / total) * 100}%`, background: 'linear-gradient(90deg,#6d28d9,#a855f7)' }}
        />
      </div>
      <span className="text-xs text-[#4a4a6a] shrink-0">{current}/{total}</span>
      <span className="text-xs text-[#22c55e] shrink-0 font-medium">{score} ✓</span>
    </div>
  );
}

/* ── Option button ──────────────────────────────────────────── */
function OptionBtn({
  letter, text, state, onClick,
}: { letter: string; text: string; state: 'idle' | 'correct' | 'wrong' | 'missed'; onClick: () => void }) {
  const styles = {
    idle:   'border-[#1e1e2e] hover:border-[#6d28d9]/50 hover:bg-[#16162a] cursor-pointer text-[#9ca3af]',
    correct:'border-[#22c55e]/60 bg-[#22c55e]/8 text-white',
    wrong:  'border-[#ef4444]/60 bg-[#ef4444]/8 text-[#fca5a5]',
    missed: 'border-[#22c55e]/40 bg-[#22c55e]/5 text-[#86efac]',
  }[state];
  const dot = { idle:'bg-[#2a2a3e]', correct:'bg-[#22c55e]', wrong:'bg-[#ef4444]', missed:'bg-[#22c55e]' }[state];

  return (
    <button
      onClick={onClick}
      disabled={state !== 'idle'}
      className={`flex items-start gap-3 w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${styles}`}
    >
      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${dot} text-white`}>
        {letter}
      </span>
      <span className="leading-relaxed">{text}</span>
    </button>
  );
}

/* ── Quiz card ──────────────────────────────────────────────── */
function QuizCard({
  question, index, total, score, selected, onSelect, onNext, isLast,
}: {
  question: Question; index: number; total: number; score: number;
  selected: string | null; onSelect: (o: string) => void; onNext: () => void; isLast: boolean;
}) {
  const opts = ['A', 'B', 'C', 'D'] as const;

  function optState(opt: string): 'idle' | 'correct' | 'wrong' | 'missed' {
    if (!selected) return 'idle';
    if (opt === question.correct) return selected === opt ? 'correct' : 'missed';
    if (opt === selected) return 'wrong';
    return 'idle';
  }

  const isRight = selected === question.correct;

  return (
    <div>
      <ProgressBar current={index} total={total} score={score} />

      <div className="bg-[#13131e] border border-[#1e1e2e] rounded-2xl p-6">
        {/* Type badge + number */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-semibold text-[#6d28d9] uppercase tracking-widest">
            Q{index + 1}
          </span>
          {question.type && (
            <span className="text-[10px] px-2 py-0.5 bg-[#1e1e2e] rounded-full text-[#4a4a6a] capitalize">
              {question.type.replace('-', ' ')}
            </span>
          )}
        </div>

        <p className="text-white leading-relaxed mb-1">{question.question}</p>
        {question.code && <CodeBlock code={question.code} />}

        <div className="flex flex-col gap-2 mt-4">
          {opts.map(opt => (
            <OptionBtn
              key={opt}
              letter={opt}
              text={question.options[opt]}
              state={optState(opt)}
              onClick={() => !selected && onSelect(opt)}
            />
          ))}
        </div>

        {/* Explanation panel */}
        {selected && (
          <div className={`mt-4 rounded-xl border p-4 text-sm ${
            isRight ? 'border-[#22c55e]/30 bg-[#22c55e]/5' : 'border-[#ef4444]/30 bg-[#ef4444]/5'
          }`}>
            <p className="font-semibold text-white mb-2">
              {isRight ? '✓ Correct!' : `✗ Incorrect — answer is ${question.correct}`}
            </p>
            {/* Why correct is correct */}
            <p className="text-[#86efac] text-xs mb-2">
              ✅ {getExplanation(question.explanation, 'correct')}
            </p>
            {/* Why each wrong option is wrong */}
            <div className="flex flex-col gap-1">
              {opts.filter(o => o !== question.correct).map(o => (
                <p key={o} className="text-[#9ca3af] text-xs">
                  <span className="text-[#ef4444] font-semibold">{o}:</span>{' '}
                  {getExplanation(question.explanation, o)}
                </p>
              ))}
            </div>
          </div>
        )}

        {selected && (
          <button
            onClick={onNext}
            className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold transition-colors bg-[#6d28d9] hover:bg-[#7c3aed] text-white"
          >
            {isLast ? 'See Results →' : 'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Results ────────────────────────────────────────────────── */
function Results({
  score, total, questions, answers, topic, onRetry,
}: { score: number; total: number; questions: Question[]; answers: Answer[]; topic: Topic; onRetry: () => void }) {
  const pct    = Math.round((score / total) * 100);
  const passed = pct >= 80;
  const nextTopic = FINAL_TOPICS.find(t => t.number === topic.number + 1);

  // Save to localStorage
  if (typeof window !== 'undefined') {
    try {
      const saved = JSON.parse(localStorage.getItem('cs1021c-scores') || '{}');
      if (!saved[topic.id] || saved[topic.id] < pct) {
        saved[topic.id] = pct;
        localStorage.setItem('cs1021c-scores', JSON.stringify(saved));
      }
    } catch {}
  }

  return (
    <div>
      {/* Score hero */}
      <div className={`rounded-2xl border p-6 mb-6 text-center ${
        passed ? 'border-[#22c55e]/30 bg-[#22c55e]/5' : 'border-[#f59e0b]/30 bg-[#f59e0b]/5'
      }`}>
        <div className="text-6xl font-bold text-white mb-1">{pct}%</div>
        <p className="text-[#9ca3af] text-sm">{score} / {total} correct</p>
        <p className={`text-sm font-semibold mt-3 ${passed ? 'text-[#22c55e]' : 'text-[#f59e0b]'}`}>
          {passed ? '✓ Topic mastered — great work!' : `Keep going — need 80% to pass (retry to improve)`}
        </p>
      </div>

      {/* Q-by-Q review */}
      <div className="flex flex-col gap-3 mb-6">
        <p className="text-xs font-semibold text-[#3a3a54] uppercase tracking-widest">Review All Questions</p>
        {questions.map((q, i) => {
          const ans       = answers.find(a => a.q === i);
          const wasRight  = ans?.correct ?? false;
          const selected  = ans?.selected ?? '';
          return (
            <div key={q.id} className={`bg-[#13131e] rounded-xl border p-4 ${wasRight ? 'border-[#22c55e]/20' : 'border-[#ef4444]/20'}`}>
              <div className="flex gap-2 items-start mb-2">
                <span className={`text-xs font-bold shrink-0 mt-0.5 ${wasRight ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                  {wasRight ? '✓' : '✗'} Q{i + 1}
                </span>
                <p className="text-sm text-[#c9d1e0]">{q.question}</p>
              </div>
              {q.code && <CodeBlock code={q.code} />}
              {!wasRight && (
                <p className="text-xs text-[#6b7280] mb-1">
                  You chose <span className="text-[#fca5a5]">{selected}: {q.options[selected as keyof typeof q.options]}</span>
                  {' → '}
                  Correct: <span className="text-[#86efac]">{q.correct}: {q.options[q.correct as keyof typeof q.options]}</span>
                </p>
              )}
              <p className="text-xs text-[#22c55e] mb-1">✅ {getExplanation(q.explanation, 'correct')}</p>
              <div className="flex flex-col gap-0.5">
                {(['A','B','C','D'] as const).filter(o => o !== q.correct).map(o => (
                  <p key={o} className="text-xs text-[#4a4a6a]">
                    <span className="text-[#ef4444]">{o}:</span> {getExplanation(q.explanation, o)}
                  </p>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="flex-1 py-2.5 border border-[#1e1e2e] hover:border-[#6d28d9]/40 text-[#6b7280] hover:text-white rounded-xl text-sm font-medium transition-colors"
        >
          Retry topic
        </button>
        {nextTopic ? (
          <Link href={`/study/${nextTopic.id}`} className="flex-1 py-2.5 bg-[#6d28d9] hover:bg-[#7c3aed] text-white rounded-xl text-sm font-semibold text-center transition-colors">
            Next: {nextTopic.title} →
          </Link>
        ) : (
          <Link href="/mock-exam?v=A" className="flex-1 py-2.5 bg-[#6d28d9] hover:bg-[#7c3aed] text-white rounded-xl text-sm font-semibold text-center transition-colors">
            Take Predicted Final →
          </Link>
        )}
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */
export default function StudyPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = use(params);
  const topic = FINAL_TOPICS.find(t => t.id === topicId);

  const [phase, setPhase]       = useState<Phase>('intro');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers]   = useState<Answer[]>([]);
  const [error, setError]       = useState<string | null>(null);

  if (!topic) return (
    <div className="p-8">
      <p className="text-[#ef4444]">Topic not found.</p>
      <Link href="/" className="text-[#6d28d9] text-sm mt-2 block">← Dashboard</Link>
    </div>
  );

  async function startQuiz() {
    setPhase('loading');
    setError(null);
    try {
      const res  = await fetch(`/data/topics/${topic!.id}.json`);
      if (!res.ok) throw new Error(`Could not load topic data (${res.status})`);
      const data = await res.json();
      setQuestions(data.questions);
      setCurrentQ(0); setSelected(null); setAnswers([]);
      setPhase('quizzing');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load quiz');
      setPhase('intro');
    }
  }

  function handleSelect(opt: string) {
    if (selected) return;
    setSelected(opt);
    setAnswers(prev => [...prev, { q: currentQ, selected: opt, correct: opt === questions[currentQ].correct }]);
  }

  function handleNext() {
    if (currentQ < questions.length - 1) { setCurrentQ(p => p + 1); setSelected(null); }
    else setPhase('done');
  }

  const score = answers.filter(a => a.correct).length;

  return (
    <div className="p-8 max-w-2xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#3a3a54] mb-7">
        <Link href="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <span className="text-[#9ca3af]">{topic.title}</span>
      </div>

      {/* INTRO */}
      {phase === 'intro' && (
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
              style={{ backgroundColor: `${topic.color}18`, color: topic.color }}>
              {topic.number}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{topic.title}</h2>
              <p className="text-xs text-[#4a4a6a]">~{topic.predictedQuestions} predicted on final · 15 practice questions</p>
            </div>
          </div>

          <div className="bg-[#13131e] border border-[#1e1e2e] rounded-xl p-5 mb-4">
            <p className="text-[10px] font-semibold text-[#3a3a54] uppercase tracking-widest mb-3">Key Concepts</p>
            <div className="flex flex-col gap-1.5">
              {topic.keyConcepts.map(c => (
                <div key={c} className="flex items-start gap-2 text-sm text-[#9ca3af]">
                  <span className="text-[#6d28d9] shrink-0">›</span>{c}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#13131e] border border-[#1e1e2e] rounded-xl p-4 mb-5 text-xs text-[#4a4a6a]">
            <p className="font-semibold text-[#6b7280] mb-1.5">Source files</p>
            <p>📖 {topic.lectureFile}</p>
            {topic.quizFiles.map(f => <p key={f}>📝 {f}</p>)}
          </div>

          {error && (
            <div className="bg-[#ef4444]/10 border border-[#ef4444]/20 rounded-xl p-3 mb-4 text-sm text-[#fca5a5]">{error}</div>
          )}

          <button onClick={startQuiz}
            className="w-full py-3 bg-[#6d28d9] hover:bg-[#7c3aed] text-white rounded-xl font-semibold transition-colors">
            Start 15-Question Quiz
          </button>
          <p className="text-center text-[10px] text-[#3a3a54] mt-2">
            Questions crafted from Prof. Cheng's lectures & quiz keys
          </p>
        </div>
      )}

      {/* LOADING */}
      {phase === 'loading' && (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <div className="relative w-10 h-10">
            <div className="w-10 h-10 border-2 border-[#1e1e2e] rounded-full" />
            <div className="w-10 h-10 border-2 border-[#6d28d9] border-t-transparent rounded-full animate-spin absolute inset-0" />
          </div>
          <div className="text-center">
            <p className="text-white text-sm font-medium">Loading quiz...</p>
            <p className="text-[#3a3a54] text-xs mt-1">15 questions from Prof. Cheng's lectures & quiz keys</p>
          </div>
        </div>
      )}

      {/* QUIZZING */}
      {phase === 'quizzing' && questions[currentQ] && (
        <QuizCard
          question={questions[currentQ]}
          index={currentQ}
          total={questions.length}
          score={score}
          selected={selected}
          onSelect={handleSelect}
          onNext={handleNext}
          isLast={currentQ === questions.length - 1}
        />
      )}

      {/* DONE */}
      {phase === 'done' && (
        <Results
          score={score}
          total={questions.length}
          questions={questions}
          answers={answers}
          topic={topic}
          onRetry={() => setPhase('intro')}
        />
      )}
    </div>
  );
}
