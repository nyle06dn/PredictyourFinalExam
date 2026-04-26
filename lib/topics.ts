export interface Topic {
  id: string;
  number: number;
  title: string;
  lectureFile: string;
  quizFiles: string[];
  keyConcepts: string[];
  predictedQuestions: number;
  color: string;
}

export const FINAL_TOPICS: Topic[] = [
  {
    id: 'classes',
    number: 1,
    title: 'Classes',
    lectureFile: 'Classes.pdf',
    quizFiles: ['CS1021C Quiz 16 key.pdf'],
    keyConcepts: ['OOP vs procedural', 'UML diagram', 'class vs object vs instance', 'public/private access', 'accessor/mutator methods', 'constructor/destructor', 'new/delete operators', '.h/.cpp file separation', 'inline functions'],
    predictedQuestions: 5,
    color: '#6d28d9',
  },
  {
    id: 'classes-ii',
    number: 2,
    title: 'Classes II',
    lectureFile: 'Classes II.pdf',
    quizFiles: ['CS1021C Quiz 17 key.pdf'],
    keyConcepts: ['static members', 'friend functions', 'operator overloading', 'class composition', 'const member functions'],
    predictedQuestions: 4,
    color: '#7c3aed',
  },
  {
    id: 'copying-objects',
    number: 3,
    title: 'Copying Objects',
    lectureFile: 'Copying Objects.pdf',
    quizFiles: ['CS1021C Quiz 18 key.pdf'],
    keyConcepts: ['default vs custom copy constructor', 'operator= overload', 'pass by value vs reference (fun(M) vs fun(M&))', 'type conversion overload', 'this pointer'],
    predictedQuestions: 4,
    color: '#2563eb',
  },
  {
    id: 'strings',
    number: 4,
    title: 'C++ String Class',
    lectureFile: 'C++ string Class.pdf',
    quizFiles: ['CS1021C Quiz 19 key.pdf'],
    keyConcepts: ['basic_string template', 'string as STL container', 'operators (+, +=, <, [])', 'length/substr/append/insert/find', 'string + recursion (permutations/subsets)'],
    predictedQuestions: 4,
    color: '#0891b2',
  },
  {
    id: 'sets-sudoku',
    number: 5,
    title: 'Sets & Sudoku',
    lectureFile: 'Sets and Sudoku.pdf',
    quizFiles: ['CS1021C Quiz 20 key.pdf'],
    keyConcepts: ['bool[9] as set representation', 'bool matrix[9][9][9]', 'int groups[27][9][2]', 'size / isSubset / isDisjoint / difference_update'],
    predictedQuestions: 4,
    color: '#059669',
  },
  {
    id: 'vector',
    number: 6,
    title: 'Vector (STL)',
    lectureFile: 'Vector.pdf',
    quizFiles: ['CS1021C Quiz 21 key.pdf'],
    keyConcepts: ['STL overview', 'class templates', 'vector<T>', 'size vs capacity', 'push_back/pop_back', 'begin/end iterators', 'count/max_element algorithms', 'bounds errors'],
    predictedQuestions: 5,
    color: '#d97706',
  },
  {
    id: 'backtracking',
    number: 7,
    title: 'Backtracking',
    lectureFile: 'Backtracking.pdf',
    quizFiles: ['CS1021C Quiz 22 key.pdf'],
    keyConcepts: ['when constraint rules alone fail', 'recursive guess-and-check', 'solutionViable() check', 'recursive solve(matrix)', 'Sudoku application'],
    predictedQuestions: 3,
    color: '#dc2626',
  },
  {
    id: 'stl-set',
    number: 8,
    title: 'STL Set',
    lectureFile: 'Set.pdf',
    quizFiles: ['CS1021C Quiz 23 key.pdf', 'CS1021C Quiz 24 key.pdf'],
    keyConcepts: ['set vs unordered_set', 'insert/erase', 'begin/end iterators', 'find()', 'range-based for: for (auto& m : M)', 'set operations'],
    predictedQuestions: 5,
    color: '#9333ea',
  },
];
