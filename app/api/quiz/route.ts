import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getLectureBase64, getQuizBase64 } from '@/lib/pdf';
import { getProfStyle } from '@/lib/markdown';
import { FINAL_TOPICS } from '@/lib/topics';

export async function POST(req: NextRequest) {
  try {
    const { topicId, count = 15 } = await req.json();

    const topic = FINAL_TOPICS.find(t => t.id === topicId);
    if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set. Add it to web/.env.local' },
        { status: 500 }
      );
    }

    // Step 1: Extract prof style from README + Summary
    const profStyle = getProfStyle();

    // Step 2: Read lecture + quiz PDFs for this topic
    const lectureData = getLectureBase64(topic.lectureFile);
    const quizData    = topic.quizFiles.map(f => getQuizBase64(f));

    const pdfParts = [
      { inlineData: { mimeType: 'application/pdf' as const, data: lectureData } },
      ...quizData.map(data => ({ inlineData: { mimeType: 'application/pdf' as const, data } })),
    ];

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are generating practice exam questions for CS1021C (Intro to C++) at University of Cincinnati.

=== STEP 1: PROFESSOR STYLE (extracted from README and Summary) ===
${profStyle}

=== STEP 2: APPLY STYLE TO THIS TOPIC ===
Topic: "${topic.title}"
Key concepts: ${topic.keyConcepts.join(', ')}

The attached PDFs are:
1. The lecture slides for "${topic.title}"
2. The quiz key(s) Prof. Cheng used as source material for his exams

Generate exactly ${count} multiple-choice questions strictly based on what appears in these PDFs.
Apply Prof. Cheng's distractor rules exactly:
- One correct answer
- Distractor 1: off-by-one boundary or iteration
- Distractor 2: operator/keyword swap
- Distractor 3: logically inverted condition OR "sounds official" wrong term

Mix question types: ~4 terminology, ~5 code-reading/tracing, ~4 concept-application, ~2 code-completion.
For code questions, always include the full C++ snippet.

Return ONLY a valid JSON array — no markdown fences, no explanation, just the array:
[
  {
    "id": 1,
    "type": "code-trace",
    "question": "Full question text",
    "code": "C++ snippet or null",
    "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
    "correct": "B",
    "explanation": {
      "correct": "B is correct because [specific reason from the lecture].",
      "A": "Wrong: [exactly why A fails — one sentence].",
      "C": "Wrong: [exactly why C fails — one sentence].",
      "D": "Wrong: [exactly why D fails — one sentence]."
    }
  }
]`;

    const result = await model.generateContent([...pdfParts, prompt]);
    const text   = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('Gemini did not return valid JSON');

    const questions = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ questions, topic: { id: topic.id, title: topic.title } });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
