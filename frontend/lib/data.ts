export interface AnalysisResult {
  confidenceScore: number
  confidenceLabel: "High" | "Medium" | "Low"
  issues: string[]
  tips: string[]
}

export const sampleAnalysisResult: AnalysisResult = {
  confidenceScore: 78,
  confidenceLabel: "High",
  issues: [
    "Occasional filler words detected (um, uh)",
    "Slight pitch variation in middle section",
    "Brief pause longer than 2 seconds detected",
  ],
  tips: [
    "Practice reducing filler words by pausing silently instead",
    "Maintain consistent energy throughout your speech",
    "Use strategic pauses for emphasis, but keep them under 2 seconds",
    "Record yourself regularly to identify patterns",
  ],
}

export const mockInterviewQuestions = [
  "Tell me about yourself and your background.",
  "What is your greatest professional achievement?",
  "Describe a challenging situation you faced at work and how you handled it.",
  "Where do you see yourself in five years?",
  "Why are you interested in this position?",
  "What are your greatest strengths and weaknesses?",
  "Tell me about a time you showed leadership.",
  "How do you handle pressure and tight deadlines?",
  "What motivates you to do your best work?",
  "Do you have any questions for me?",
]

export const resumeInterviewQuestions = [
  "I see you worked at [Company]. What was your most significant contribution there?",
  "Your resume mentions [Skill]. Can you give me an example of how you applied it?",
  "Tell me more about the [Project] you listed. What was your role?",
  "I noticed a gap in your employment history. Can you explain that?",
  "What made you transition from [Role A] to [Role B]?",
  "How did your experience at [University] prepare you for this field?",
  "You mention proficiency in [Technology]. How would you rate your expertise?",
  "What inspired you to pursue a career in this industry?",
]

export function getRandomQuestion(questions: string[]): string {
  return questions[Math.floor(Math.random() * questions.length)]
}

export function generateAnalysisResult(): AnalysisResult {
  const score = Math.floor(Math.random() * 40) + 55 // 55-95
  let label: "High" | "Medium" | "Low"
  
  if (score >= 80) {
    label = "High"
  } else if (score >= 60) {
    label = "Medium"
  } else {
    label = "Low"
  }

  const allIssues = [
    "Filler words detected (um, uh, like)",
    "Speaking pace too fast in some sections",
    "Pitch instability detected",
    "Long pauses between sentences",
    "Volume fluctuation noticed",
    "Monotone delivery in parts",
    "Nervous energy detected in voice",
    "Rushed ending detected",
  ]

  const allTips = [
    "Practice with a timer to maintain consistent pace",
    "Record yourself and listen for filler words",
    "Take deep breaths before speaking",
    "Use strategic pauses for emphasis",
    "Maintain eye contact with your camera",
    "Smile while speaking to sound more confident",
    "Practice power poses before interviews",
    "Prepare key talking points in advance",
  ]

  const numIssues = Math.floor(Math.random() * 3) + 1
  const numTips = Math.floor(Math.random() * 2) + 3

  const shuffledIssues = [...allIssues].sort(() => Math.random() - 0.5)
  const shuffledTips = [...allTips].sort(() => Math.random() - 0.5)

  return {
    confidenceScore: score,
    confidenceLabel: label,
    issues: shuffledIssues.slice(0, numIssues),
    tips: shuffledTips.slice(0, numTips),
  }
}
