import Link from 'next/link';
import { FINAL_TOPICS } from '@/lib/topics';

const EXAM_VARIANTS = [
  { id: 'A', label: 'Final Exam A', focus: 'Terminology & code reading', color: '#6d28d9' },
  { id: 'B', label: 'Final Exam B', focus: 'Code tracing & off-by-one', color: '#0891b2' },
  { id: 'C', label: 'Final Exam C', focus: 'Edge cases & tricky distractors', color: '#059669' },
];

export default function Dashboard() {
  const totalPredicted = FINAL_TOPICS.reduce((s, t) => s + t.predictedQuestions, 0);

  return (
    <div className="min-h-screen p-8 max-w-4xl">

      {/* Header */}
      <div className="mb-10">
        <p className="text-[#6d28d9] text-xs font-semibold uppercase tracking-widest mb-1">CS1021C · Prof. Yizong Cheng</p>
        <h1 className="text-3xl font-bold text-white mb-2">Final Exam Prep</h1>
        <p className="text-[#6b7280] text-sm">
          8 topics · 15 questions each · 3 predicted finals · All generated from your actual PDFs in Prof. Cheng's exact style
        </p>
      </div>

      {/* How it works */}
      <div className="bg-[#13131e] border border-[#1e1e2e] rounded-xl p-4 mb-10 flex gap-3 items-start">
        <span className="text-lg shrink-0">🔬</span>
        <div>
          <p className="text-white text-sm font-medium mb-1">How questions are generated</p>
          <p className="text-[#6b7280] text-xs leading-relaxed">
            Before every quiz, the app reads your <code className="text-[#a78bfa] bg-[#1e1e2e] px-1 rounded">README.md</code> and <code className="text-[#a78bfa] bg-[#1e1e2e] px-1 rounded">CS1021C_Project_Summary.md</code> to extract Prof. Cheng's exact distractor rules — off-by-one boundaries, operator swaps, De Morgan's inversions, and "sounds official" traps. Then it reads the actual lecture PDF + quiz key for your topic and generates questions that match his real exam style.
          </p>
        </div>
      </div>

      {/* Topics — course path */}
      <div className="mb-10">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-[#6d28d9]/20 flex items-center justify-center text-[#a78bfa] text-xs">①</span>
          Practice by Topic
          <span className="text-[#3a3a54] text-xs font-normal ml-1">15 questions each</span>
        </h2>

        <div className="flex flex-col gap-2">
          {FINAL_TOPICS.map((topic, idx) => (
            <Link
              key={topic.id}
              href={`/study/${topic.id}`}
              className="group flex items-center gap-4 bg-[#13131e] border border-[#1e1e2e] hover:border-[#6d28d9]/40 rounded-xl px-5 py-4 transition-all hover:bg-[#16162a]"
            >
              {/* Number */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
                style={{ backgroundColor: `${topic.color}18`, color: topic.color }}
              >
                {topic.number}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm">{topic.title}</p>
                <p className="text-[#4a4a6a] text-xs truncate mt-0.5">
                  {topic.keyConcepts.slice(0, 4).join(' · ')}
                </p>
              </div>

              {/* Meta */}
              <div className="text-right shrink-0">
                <p className="text-[#3a3a54] text-xs">~{topic.predictedQuestions} on final</p>
                <p className="text-[#6d28d9] text-xs mt-0.5 group-hover:text-[#a78bfa] transition-colors">
                  Practice →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 3 Final Exams */}
      <div>
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-[#6d28d9]/20 flex items-center justify-center text-[#a78bfa] text-xs">②</span>
          Predicted Final Exams
          <span className="text-[#3a3a54] text-xs font-normal ml-1">30 questions · 3 different variants</span>
        </h2>

        <div className="grid grid-cols-3 gap-3">
          {EXAM_VARIANTS.map(exam => (
            <Link
              key={exam.id}
              href={`/mock-exam?v=${exam.id}`}
              className="group bg-[#13131e] border border-[#1e1e2e] hover:border-[#6d28d9]/40 rounded-xl p-5 transition-all hover:bg-[#16162a]"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold mb-3"
                style={{ backgroundColor: `${exam.color}18`, color: exam.color }}
              >
                {exam.id}
              </div>
              <p className="text-white font-semibold text-sm mb-1">{exam.label}</p>
              <p className="text-[#4a4a6a] text-xs mb-3 leading-relaxed">{exam.focus}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#3a3a54]">~{totalPredicted} Qs · All 8 topics</span>
              </div>
              <p className="text-[#6d28d9] text-xs mt-2 group-hover:text-[#a78bfa] transition-colors">Take exam →</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
