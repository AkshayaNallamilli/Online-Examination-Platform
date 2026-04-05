import { createRequire } from "module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

/**
 * Parse PDF file and extract questions
 * Expected Format:
 * Q1) Question text?
 * A) Option A
 * B) Option B
 * C) Option C
 * D) Option D
 * Answer: A
 * Marks: 1
 * Difficulty: Easy (optional)
 * Section: Topic (optional)
 */
export async function parsePDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    const text = data.text;
    return parseQuestionsFromText(text);
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error.message}`);
  }
}

/**
 * Parse DOCX file and extract questions
 */
export async function parseDOCX(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value;
    return parseQuestionsFromText(text);
  } catch (error) {
    throw new Error(`Failed to parse DOCX: ${error.message}`);
  }
}

/**
 * Core logic to parse questions from text content
 * Supports MCQ, ShortAnswer, and Writing formats
 */
function parseQuestionsFromText(text) {
  const questions = [];
  
  // Split by Q1), Q2), Q3), etc. or Question 1, Question 2, etc.
  const questionBlocks = text.split(/(?:^|\n)\s*(?:Q|Question)\s*(?:\d+\)?)\s*/gm);
  
  for (let i = 1; i < questionBlocks.length; i++) {
    const block = questionBlocks[i].trim();
    if (!block) continue;

    try {
      const question = extractQuestionData(block);
      if (question && question.questionText) {
        questions.push(question);
      }
    } catch (error) {
      console.warn(`Error parsing question block ${i}:`, error.message);
    }
  }

  return questions;
}

/**
 * Extract individual question data from a block
 * Auto-detects MCQ vs ShortAnswer vs Writing based on format
 */
function extractQuestionData(block) {
  const lines = block.split("\n").map((l) => l.trim()).filter((l) => l);
  
  if (lines.length < 5) return null; // Need at least question + 4 options

  const question = {
    questionText: "",
    type: "MCQ",
    options: [],
    correctIndex: -1,
    marks: 1,
    difficulty: "Easy",
    section: "",
    explanation: "",
    modelAnswer: "",
    maxCharacters: 500,
  };

  let optionMap = {};
  let currentLine = 0;

  // First line is the question
  question.questionText = lines[currentLine] || "";
  currentLine++;

  // Extract options (A, B, C, D) - more flexible pattern
  const optionPattern = /^[a\)]?\s*([A-Da-d])\s*[.):\-]?\s*(.+)/i;
  
  while (question.options.length < 4 && currentLine < lines.length) {
    const line = lines[currentLine];
    
    // Check if this line is an option
    const match = line.match(optionPattern);
    if (match) {
      const letter = match[1].toUpperCase();
      const text = match[2].trim();
      
      // Ensure it's actually an option letter
      if (/^[A-D]$/i.test(letter)) {
        question.options.push(text);
        optionMap[letter] = question.options.length - 1;
      }
    }
    
    // Stop if we hit answer/metadata
    if (line.match(/^(?:Answer|Ans|Correct|Explanation|Marks?|Difficulty)\s*/i)) {
      break;
    }
    
    currentLine++;
  }

  // If we found all 4 options, it's MCQ
  if (question.options.length === 4) {
    question.type = "MCQ";
  } else {
    // Not MCQ - could be ShortAnswer or Writing
    const blockLower = block.toLowerCase();
    question.type = blockLower.includes("essay") || blockLower.includes("writing") ? "Writing" : "ShortAnswer";
    question.options = []; // Clear invalid options
  }

  // Extract metadata from remaining lines
  for (let i = currentLine; i < lines.length; i++) {
    const line = lines[i];
    
    if (question.type === "MCQ" && line.match(/^(?:Answer|Ans|Correct)\s*[):\-]?\s*([A-D])/i)) {
      const ansMatch = line.match(/([A-D])/i);
      if (ansMatch) {
        const ansLetter = ansMatch[1].toUpperCase();
        question.correctIndex = optionMap[ansLetter] ?? -1;
      }
    } else if (line.match(/^(?:Model|Expected)\s*(?:Answer|Response)\s*[):\-]?\s*(.+)/i)) {
      const modelMatch = line.match(/^(?:Model|Expected)\s*(?:Answer|Response)\s*[):\-]?\s*(.+)/i);
      if (modelMatch) {
        question.modelAnswer = modelMatch[1].trim();
      }
    } else if (line.match(/^Max\s*(?:Characters|Words)\s*[):\-]?\s*(\d+)/i)) {
      const maxMatch = line.match(/(\d+)/);
      if (maxMatch) {
        question.maxCharacters = parseInt(maxMatch[1], 10);
      }
    } else if (line.match(/^Marks?\s*[):\-]?\s*(\d+)/i)) {
      const marksMatch = line.match(/(\d+)/);
      if (marksMatch) {
        question.marks = parseInt(marksMatch[1], 10);
      }
    } else if (line.match(/^Difficulty\s*[):\-]?\s*(Easy|Medium|Hard)/i)) {
      const diffMatch = line.match(/(Easy|Medium|Hard)/i);
      if (diffMatch) {
        question.difficulty = diffMatch[1];
      }
    } else if (line.match(/^(?:Section|Topic|Unit|Tags)\s*[):\-]?\s*(.+)/i)) {
      const secMatch = line.match(/^(?:Section|Topic|Unit|Tags)\s*[):\-]?\s*(.+)/i);
      if (secMatch) {
        question.section = secMatch[1].trim();
      }
    } else if (line.match(/^Explanation\s*[):\-]?\s*(.+)/i)) {
      const expMatch = line.match(/^Explanation\s*[):\-]?\s*(.+)/i);
      if (expMatch) {
        question.explanation = expMatch[1].trim();
      }
    }
  }

  // Validate minimum requirements
  if (!question.questionText) {
    return null;
  }

  // Type-specific validation
  if (question.type === "MCQ") {
    if (question.options.length === 4 && question.correctIndex >= 0) {
      return question;
    }
    // If answer is missing, still return the question (teacher can set it manually)
    if (question.options.length === 4) {
      question.correctIndex = 0; // Default to first option
      return question;
    }
    return null; // Invalid MCQ
  } else if (question.type === "ShortAnswer") {
    // ShortAnswer requires model answer
    return question.modelAnswer ? question : null;
  } else {
    // Writing is more flexible
    return question;
  }
}

/**
 * Validate parsed questions
 */
export function validateQuestions(questions) {
  const errors = [];
  
  questions.forEach((q, index) => {
    if (!q.questionText) {
      errors.push(`Question ${index + 1}: Missing question text`);
      return;
    }
    
    if (q.type === "MCQ") {
      if (!q.options || q.options.length !== 4) {
        errors.push(`Question ${index + 1}: MCQ must have exactly 4 options`);
      }
      // Allow defaulted answers - don't error on missing answer
    } else if (q.type === "ShortAnswer") {
      if (!q.modelAnswer || q.modelAnswer.trim().length === 0) {
        errors.push(`Question ${index + 1}: Short answer requires model answer`);
      }
    }
    // Writing questions are flexible - no mandatory answer required
    
    if (!q.marks || q.marks <= 0) {
      errors.push(`Question ${index + 1}: Invalid marks (will default to 1)`);
    }
  });

  return errors;
}

/**
 * Clean and normalize question data
 */
export function normalizeQuestions(questions) {
  return questions.map((q) => ({
    questionText: q.questionText.trim(),
    type: q.type || "MCQ",
    difficulty: ["Easy", "Medium", "Hard"].includes(q.difficulty) ? q.difficulty : "Easy",
    marks: Math.max(1, q.marks),
    options: q.type === "MCQ" ? q.options.map((opt) => opt.trim()) : [],
    correctIndex: q.type === "MCQ" ? Math.min(3, Math.max(0, q.correctIndex)) : -1,
    modelAnswer: q.modelAnswer ? q.modelAnswer.trim() : "",
    maxCharacters: q.type === "MCQ" ? 0 : Math.max(100, q.maxCharacters || 500),
    explanation: (q.explanation || "").trim(),
    tags: (q.section ? [q.section] : []).filter((t) => t),
  }));
}
