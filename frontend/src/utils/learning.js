export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const LANGUAGES = ["English", "Tamil", "Hindi"];

export const CURATED_TOPICS = [
  {
    id: "binary-search",
    title: "Binary Search",
    category: "Data Structures & Algorithms",
    duration: "15m",
    description:
      "Divide-and-conquer searching on sorted arrays, index bounds, and O(log n) intuition.",
    tags: ["algorithms", "sorted-array", "O(log n)"],
    defaultLevel: "Beginner",
  },
  {
    id: "python-fundamentals",
    title: "Python Fundamentals",
    category: "Programming",
    duration: "20m",
    description:
      "Variables, control flow, functions, list slicing, and mutable vs immutable types.",
    tags: ["python", "functions", "loops"],
    defaultLevel: "Beginner",
  },
  {
    id: "dbms-sql",
    title: "DBMS & SQL",
    category: "Databases",
    duration: "20m",
    description:
      "Relational keys, joins, normalization, indexing, and query execution fundamentals.",
    tags: ["sql", "normalization", "joins"],
    defaultLevel: "Intermediate",
  },
  {
    id: "linear-equations",
    title: "Linear Equations",
    category: "Mathematics",
    duration: "15m",
    description:
      "Slope-intercept form, isolating variables, and balancing equations step by step.",
    tags: ["algebra", "equations", "graphs"],
    defaultLevel: "Beginner",
  },
  {
    id: "operating-systems",
    title: "Operating Systems",
    category: "Systems",
    duration: "25m",
    description:
      "Processes vs threads, CPU scheduling, deadlocks, and virtual memory basics.",
    tags: ["processes", "threads", "scheduling"],
    defaultLevel: "Intermediate",
  },
];

export const DIAGNOSTIC_BANKS = {
  "Binary Search": [
    {
      question: "What is binary search used for?",
      options: [
        "Sorting an unsorted array in place",
        "Finding an element in a sorted array",
        "Finding the largest element in an unsorted list",
        "Reversing the order of array elements",
      ],
      answer: 1,
      concept: "Basic understanding",
    },
    {
      question: "What is a key requirement for standard binary search to work?",
      options: [
        "The array must be sorted",
        "The array must contain only unique elements",
        "The array must have an even number of elements",
        "The array must contain only positive numbers",
      ],
      answer: 0,
      concept: "Sorted array precondition",
    },
    {
      question:
        "If the target value is greater than the middle element in an ascending sorted array, what happens next?",
      options: [
        "Search only the left half",
        "Search only the right half",
        "Restart from index 0",
        "Sort the array again",
      ],
      answer: 1,
      concept: "Search-space elimination",
    },
    {
      question: "What is the worst-case time complexity of binary search?",
      options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
      answer: 2,
      concept: "Time complexity",
    },
    {
      question:
        "If a sorted array has 16 elements, how many elements remain in the search space after one middle comparison (if not found)?",
      options: ["16", "8", "4", "2"],
      answer: 1,
      concept: "Half-space reduction",
    },
  ],
  "Python Fundamentals": [
    {
      question: "Which Python data type is immutable after creation?",
      options: ["list", "dict", "tuple", "set"],
      answer: 2,
      concept: "Mutability",
    },
    {
      question: "What does `len([10, 20, 30, 40][1:3])` evaluate to?",
      options: ["1", "2", "3", "4"],
      answer: 1,
      concept: "List slicing",
    },
    {
      question:
        "What happens if a Python function has no `return` statement and finishes running?",
      options: [
        "It raises a SyntaxError",
        "It returns 0",
        "It returns None",
        "It returns an empty string",
      ],
      answer: 2,
      concept: "Function return values",
    },
    {
      question: "Which keyword exits a loop immediately before its condition becomes false?",
      options: ["continue", "pass", "break", "skip"],
      answer: 2,
      concept: "Loop control flow",
    },
    {
      question: "Why are dictionary keys required to be hashable (e.g., strings, ints, tuples)?",
      options: [
        "So Python can sort the keys alphabetically",
        "So Python can look up values in O(1) average time using a hash table",
        "So dictionaries use less memory than lists",
        "So values cannot be modified",
      ],
      answer: 1,
      concept: "Dictionary hashing",
    },
  ],
  "DBMS & SQL": [
    {
      question: "What is the primary role of a PRIMARY KEY in a relational table?",
      options: [
        "To encrypt sensitive column values",
        "To uniquely identify each row and prevent NULL values",
        "To link two unrelated databases",
        "To automatically sort rows alphabetically on disk",
      ],
      answer: 1,
      concept: "Primary keys",
    },
    {
      question: "Which SQL clause filters grouped rows after `GROUP BY`?",
      options: ["WHERE", "ORDER BY", "HAVING", "DISTINCT"],
      answer: 2,
      concept: "Aggregation filtering",
    },
    {
      question: "What does a `LEFT JOIN` return?",
      options: [
        "Only rows that match in both tables",
        "All rows from the left table, plus matching rows (or NULLs) from the right table",
        "All rows from both tables regardless of match",
        "Only rows without matches in either table",
      ],
      answer: 1,
      concept: "Relational joins",
    },
    {
      question: "What problem does database normalization primarily reduce?",
      options: [
        "Network latency between client and server",
        "Data redundancy and update anomalies",
        "SQL syntax errors",
        "Disk encryption overhead",
      ],
      answer: 1,
      concept: "Normalization",
    },
    {
      question: "How does a B-tree database index speed up `SELECT` queries?",
      options: [
        "By compressing all table rows into a single string",
        "By allowing logarithmic-time lookups instead of full table scans",
        "By deleting duplicate rows automatically",
        "By running queries in the browser",
      ],
      answer: 1,
      concept: "Database indexing",
    },
  ],
};

export function isRealMisconception(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim().toLowerCase();
  return trimmed.length > 0 && trimmed !== "none" && trimmed !== "n/a";
}

export function getScoreTone(score) {
  const num = Number(score) || 0;
  if (num >= 70) {
    return {
      badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
      bar: "bg-emerald-500",
      text: "text-emerald-700",
      label: "Strong",
    };
  }
  if (num >= 40) {
    return {
      badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
      bar: "bg-amber-500",
      text: "text-amber-700",
      label: "Developing",
    };
  }
  return {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
    bar: "bg-rose-500",
    text: "text-rose-700",
    label: "Needs Focus",
  };
}

export function computeMasteryStats(attempts = [], diagnosticScore = null) {
  const totalAttempts = attempts.length;
  const practiceScore = totalAttempts
    ? Math.round(
        attempts.reduce((sum, item) => sum + (Number(item.score) || 0), 0) /
          totalAttempts
      )
    : 0;

  const hasDiagnostic =
    diagnosticScore !== null &&
    diagnosticScore !== undefined &&
    !Number.isNaN(Number(diagnosticScore));

  const diagnosticPct = hasDiagnostic ? Math.round(Number(diagnosticScore)) : null;

  let masteryScore = 0;
  if (hasDiagnostic && totalAttempts > 0) {
    masteryScore = Math.round(0.4 * diagnosticPct + 0.6 * practiceScore);
  } else if (totalAttempts > 0) {
    masteryScore = practiceScore;
  } else if (hasDiagnostic) {
    masteryScore = diagnosticPct;
  }

  const successfulAttempts = attempts.filter(
    (item) => (Number(item.score) || 0) >= 70
  ).length;

  const realMisconceptions = attempts.filter((item) =>
    isRealMisconception(item.misconception)
  );

  const latestAttempt = attempts[0] || null;
  const hasUnresolvedMisconception =
    latestAttempt !== null &&
    (isRealMisconception(latestAttempt.misconception) ||
      (Number(latestAttempt.score) || 0) < 70);

  const criteria = [
    {
      label: "Mastery score at least 80%",
      met: masteryScore >= 80,
      detail: `${masteryScore}% current`,
    },
    {
      label: "At least 3 practice questions attempted",
      met: totalAttempts >= 3,
      detail: `${totalAttempts}/3 completed`,
    },
    {
      label: "At least 2 successful answers (>= 70%)",
      met: successfulAttempts >= 2,
      detail: `${successfulAttempts}/2 passed`,
    },
    {
      label: "No unresolved misconception on latest attempt",
      met: totalAttempts > 0 && !hasUnresolvedMisconception,
      detail:
        totalAttempts === 0
          ? "No attempts yet"
          : hasUnresolvedMisconception
            ? "Needs follow-up check"
            : "Verified clear",
    },
  ];

  const mastered = criteria.every((c) => c.met);

  return {
    totalAttempts,
    practiceScore,
    diagnosticPct,
    masteryScore,
    successfulAttempts,
    misconceptionCount: realMisconceptions.length,
    latestMisconception:
      realMisconceptions[0]?.misconception || "None",
    hasUnresolvedMisconception,
    mastered,
    criteria,
  };
}

