import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getQuizBase64, getExamReviewBase64 } from '@/lib/pdf';
import { getProfStyle } from '@/lib/markdown';
import { FINAL_TOPICS } from '@/lib/topics';

export async function POST(req: NextRequest) {
  try {
    const { variant = 'A' } = await req.json(); // variant: 'A' | 'B' | 'C'

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set. Add it to web/.env.local' },
        { status: 500 }
      );
    }

    // Step 1: Extract prof style from README + Summary
    const profStyle = getProfStyle();

    // Step 2: Load all final section quiz keys + final exam review
    const reviewData     = getExamReviewBase64();
    const finalQuizFiles = FINAL_TOPICS.flatMap(t => t.quizFiles.map(f => ({ file: f, topic: t.title })));

    const pdfParts = [
      { inlineData: { mimeType: 'application/pdf' as const, data: reviewData } },
      ...finalQuizFiles.map(({ file }) => ({
        inlineData: { mimeType: 'application/pdf' as const, data: getQuizBase64(file) },
      })),
    ];

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const distribution = FINAL_TOPICS.map(t =>
      `• ${t.title}: ${t.predictedQuestions} questions`
    ).join('\n');

    const variantInstructions: Record<string, string> = {
      A: 'Focus more on terminology definitions and code-reading. Use straightforward code examples.',
      B: 'Focus more on code-tracing and off-by-one errors. Use slightly longer code snippets.',
      C: 'Focus more on concept application and edge cases. Mix all question types but lean toward tricky distractors.',
    };

    const prompt = `
You are generating PREDICTED FINAL EXAM — Variant ${variant} — for CS1021C (Intro to C++) at University of Cincinnati, Prof. Yizong Cheng.

=== STEP 1: PROFESSOR STYLE (extracted from README and Summary) ===
${profStyle}

=== STEP 2: GENERATE THE EXAM ===
Variant ${variant} focus: ${variantInstructions[variant]}

The attached PDFs are the Final Exam Review sheet and all quiz keys (Q16–Q24).
Prof. Cheng converts quiz sub-parts directly into MC exam questions.

QUESTION DISTRIBUTION (30 total):
${distribution}

Rules:
- Each question: 1 correct answer + 3 "one step wrong" distractors (per the prof style above)
- Variant ${variant} must have a DIFFERENT set of questions than other variants — different code snippets, different concepts tested, different distractors
- No question should be repeated across variants
- Base all questions strictly on the attached PDFs

Return ONLY a valid JSON array (no markdown fences):
[
  {
    "id": 1,
    "topic": "Classes",
    "type": "code-trace",
    "question": "Full question text",
    "code": "C++ snippet or null",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "correct": "A",
    "explanation": {
      "correct": "A is correct because [specific reason].",
      "B": "Wrong: [one sentence why B fails].",
      "C": "Wrong: [one sentence why C fails].",
      "D": "Wrong: [one sentence why D fails]."
    }
  }
]`;

    const result = await model.generateContent([...pdfParts, prompt]);
    const text   = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('Gemini did not return valid JSON');

    const questions = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ questions, variant });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
