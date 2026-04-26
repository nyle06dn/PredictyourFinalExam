import fs from 'fs';
import path from 'path';

// process.cwd() = /exampredictor/web when running next dev
const DATA_ROOT = path.join(process.cwd(), '..');

function readAsBase64(folder: string, filename: string): string {
  const filePath = path.join(DATA_ROOT, folder, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${folder}/${filename}`);
  }
  return fs.readFileSync(filePath).toString('base64');
}

export function getLectureBase64(filename: string) {
  return readAsBase64('Lectures', filename);
}

export function getQuizBase64(filename: string) {
  return readAsBase64('Quizzes', filename);
}

export function getExamReviewBase64() {
  return readAsBase64('ExamReviews', 'Final Exam Review.pdf');
}
