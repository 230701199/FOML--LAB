"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { AudioRecorder } from "@/components/audio-recorder"
import { ConfidenceDisplay } from "@/components/confidence-display"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { generateAnalysisResult, mockInterviewQuestions, type AnalysisResult } from "@/lib/data"
import { Loader2, BarChart3, RefreshCw, MessageSquare, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface AnswerResult {
  question: string
  result: AnalysisResult
}

export default function MockInterviewPage() {
  const [currentQuestion, setCurrentQuestion] = useState(
    mockInterviewQuestions[Math.floor(Math.random() * mockInterviewQuestions.length)]
  )
  const [audioReady, setAudioReady] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null)
  const [answerHistory, setAnswerHistory] = useState<AnswerResult[]>([])

  const handleAudioReady = (audioBlob: Blob | null) => {
    setAudioReady(audioBlob !== null)
  }

  const handleAnalyze = async () => {
    setAnalyzing(true)
    await new Promise((resolve) => setTimeout(resolve, 2500))
    const analysisResult = generateAnalysisResult()
    setCurrentResult(analysisResult)
    setAnswerHistory((prev) => [
      { question: currentQuestion, result: analysisResult },
      ...prev,
    ])
    setAnalyzing(false)
  }

  const handleNextQuestion = () => {
    let newQuestion = mockInterviewQuestions[Math.floor(Math.random() * mockInterviewQuestions.length)]
    while (newQuestion === currentQuestion && mockInterviewQuestions.length > 1) {
      newQuestion = mockInterviewQuestions[Math.floor(Math.random() * mockInterviewQuestions.length)]
    }
    setCurrentQuestion(newQuestion)
    setCurrentResult(null)
    setAudioReady(false)
  }

  const averageScore = answerHistory.length > 0
    ? Math.round(answerHistory.reduce((sum, a) => sum + a.result.confidenceScore, 0) / answerHistory.length)
    : null

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-foreground">
            Mock Interview
          </h1>
          <p className="text-muted-foreground">
            Practice answering interview questions and track your confidence
          </p>
        </div>

        {/* Stats Bar */}
        {answerHistory.length > 0 && (
          <div className="mx-auto mb-8 flex max-w-3xl justify-center gap-8">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{answerHistory.length}</p>
              <p className="text-sm text-muted-foreground">Questions Answered</p>
            </div>
            <div className="text-center">
              <p className={cn(
                "text-2xl font-bold",
                averageScore && averageScore >= 80 ? "text-green-600" :
                averageScore && averageScore >= 60 ? "text-amber-600" : "text-red-600"
              )}>
                {averageScore}%
              </p>
              <p className="text-sm text-muted-foreground">Average Score</p>
            </div>
          </div>
        )}

        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          {/* Left Column - Question & Recording */}
          <div className="space-y-6">
            {/* Question Card */}
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <CardTitle>Interview Question</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium text-foreground leading-relaxed">
                  {currentQuestion}
                </p>
              </CardContent>
            </Card>

            {/* Recording Card */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Your Answer</CardTitle>
                <CardDescription>
                  Record your response to the question above
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AudioRecorder
                  onAudioReady={handleAudioReady}
                  disabled={analyzing}
                />
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={handleAnalyze}
                disabled={!audioReady || analyzing}
                className="flex-1"
                size="lg"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <BarChart3 className="mr-2 h-5 w-5" />
                    Analyze
                  </>
                )}
              </Button>
              <Button
                onClick={handleNextQuestion}
                variant="outline"
                size="lg"
                disabled={analyzing}
              >
                <RefreshCw className="mr-2 h-5 w-5" />
                New Question
              </Button>
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="space-y-6">
            {currentResult ? (
              <>
                <ConfidenceDisplay result={currentResult} />
                <Button
                  onClick={handleNextQuestion}
                  className="w-full bg-transparent"
                  size="lg"
                  variant="outline"
                >
                  Continue to Next Question
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </>
            ) : (
              <Card className="flex h-full min-h-[400px] items-center justify-center border-border border-dashed">
                <CardContent className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                    <BarChart3 className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="mb-2 text-lg font-medium text-foreground">
                    Ready to Practice
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Record your answer and analyze your confidence level
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Answer History */}
        {answerHistory.length > 0 && (
          <div className="mx-auto mt-12 max-w-5xl">
            <h2 className="mb-4 text-xl font-bold text-foreground">Previous Answers</h2>
            <div className="space-y-3">
              {answerHistory.map((answer, index) => (
                <Card key={index} className="border-border">
                  <CardContent className="flex items-center justify-between p-4">
                    <p className="flex-1 text-sm text-foreground line-clamp-1">
                      {answer.question}
                    </p>
                    <span
                      className={cn(
                        "ml-4 rounded-full px-3 py-1 text-sm font-medium",
                        answer.result.confidenceScore >= 80
                          ? "bg-green-100 text-green-700"
                          : answer.result.confidenceScore >= 60
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-700"
                      )}
                    >
                      {answer.result.confidenceScore}%
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
