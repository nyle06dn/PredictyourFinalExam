# PredictyourFinalExam
My C++ class does not have material for final exam practice, so I make a website that create quizzes and final practice, by analyzing class's material and previous exam to copy the way professor asking question 


# CS1021C Exam Predictor & Study Portal 🚀

A custom-built interactive study platform designed specifically for the University of Cincinnati's **CS1021C — Introduction to C++** course, taught by Prof. Yizong Cheng.

This project uses AI to reverse-engineer the professor's exact exam-making style from past quizzes and lectures, generating highly accurate mock questions and final exams to help students prepare effectively.

## ✨ The "Secret Sauce": Professor-Specific Generation
Instead of generic C++ trivia, every question in this application is strictly modeled after Prof. Cheng's pedagogical style. By analyzing historical quiz-to-exam mappings, the question bank utilizes his exact distractor patterns:
* **Off-by-one boundaries** (`k <= 9` instead of `k < 10`)
* **Operator swaps** (`*ptr` vs `&ptr`, `->` vs `.`)
* **Logically inverted conditions** (De Morgan's traps like `!A && !B` vs `!A || !B`)
* **Code tracing traps** (distractors designed for running a loop one iteration too many)
* **"Sounds official" terminology** (plausible but technically incorrect terms)

## 🛠️ Features
* **Boot.dev-Inspired UI:** A dark-themed (`#0e0e16`), distraction-free interface with purple accents (`#6d28d9`) optimized for learning.
* **Topic-by-Topic Mastery:** 8 core final exam topics (Classes, Copying Objects, Strings, Sets & Sudoku, Vector, Backtracking, STL Set), each featuring 15 highly targeted multiple-choice questions.
* **Detailed Explanations:** Real-time feedback explaining exactly why the correct answer is right and why each specific distractor is wrong.
* **Mock Final Exams:** 3 full-length (30-question) predicted final exam variants (A, B, and C) balancing different focus areas.
* **Static JSON Architecture:** Zero runtime API dependencies. All questions were pre-generated via LLM and baked into static JSON files for instant, zero-latency loading.
* **Local Progress Tracking:** Automatically saves your study progress using `localStorage`.

## 💻 Tech Stack
* **Framework:** [Next.js 15.1.0](https://nextjs.org/) (App Router)
* **Library:** [React 19](https://react.dev/)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Data Layer:** Static JSON (`/public/data/`)

## 🚀 Getting Started

To run this project locally on your machine:

### 1. Clone the repository
```bash
git clone [https://github.com/yourusername/cs1021c-exam-predictor.git](https://github.com/yourusername/cs1021c-exam-predictor.git)
cd cs1021c-exam-predictor
