import fs from 'fs';
import path from 'path';

const DATA_ROOT = path.join(process.cwd(), '..');

function readFile(filename: string): string {
  const p = path.join(DATA_ROOT, filename);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : '';
}

/** Extracts the Professor's Exam-Making Style section from the Summary file. */
export function getProfStyle(): string {
  const summary = readFile('CS1021C_Project_Summary.md');
  const readme  = readFile('README.md');

  // Pull the full "Professor's Exam-Making Style" block from the Summary
  const marker = "## Professor's Exam-Making Style";
  const start  = summary.indexOf(marker);
  const end    = summary.indexOf('\n## ', start + 1);
  const styleBlock =
    start === -1
      ? ''
      : end === -1
      ? summary.slice(start)
      : summary.slice(start, end);

  // Also include the Exam 1 & 2 mapping tables so the model understands
  // exactly how many sub-parts map to how many questions
  const mappingMarker = '## Exam 1 — Quiz to Exam Mapping';
  const mappingStart  = summary.indexOf(mappingMarker);
  const mappingBlock  = mappingStart === -1 ? '' : summary.slice(mappingStart, summary.indexOf('\n## Final', mappingStart));

  return `${styleBlock}\n\n${mappingBlock}\n\nREADME excerpt:\n${readme}`.trim();
}
