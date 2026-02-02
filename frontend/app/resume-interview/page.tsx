"use client"

import React from "react"

import { useState, useRef } from "react"
import { Navigation } from "@/components/navigation"
import { AudioRecorder } from "@/components/audio-recorder"
import { ConfidenceDisplay } from "@/components/confidence-display"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { generateAnalysisResult, resumeInterviewQuestions, type AnalysisResult } from "@/lib/data"
import { Loader2, BarChart3, RefreshCw, MessageSquare, FileText, Upload, ChevronRight, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface AnswerResult {
  question: string
  result: AnalysisResult
}

export default function ResumeInterviewPage() {
  const [resumeUploaded, setResumeUploaded] = useState(false)
  const [resumeName, setResumeName] = useState("")
  const [generatingQuestions, setGeneratingQuestions] = useState(false)
  const [questionsGenerated, setQuestionsGenerated] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState("")
  const [questionIndex, setQuestionIndex] = useState(0)
  const [audioReady, setAudioReady] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null)
  const [answerHistory, setAnswerHistory] = useState<AnswerResult[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === "application/pdf") {
      setResumeName(file.name)
      setResumeUploaded(true)
    }
  }

  const handleGenerateQuestions = async () => {
    setGeneratingQuestions(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setCurrentQuestion(resumeInterviewQuestions[0])
    setQuestionIndex(0)
    setQuestionsGenerated(true)
    setGeneratingQuestions(false)
  }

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
    const nextIndex = (questionIndex + 1) % resumeInterviewQuestions.length
    setQuestionIndex(nextIndex)
    setCurrentQuestion(resumeInterviewQuestions[nextIndex])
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
            Resume-Based Interview
          </h1>
          <p className="text-muted-foreground">
            Upload your resume to get personalized interview questions
          </p>
        </div>

        {!questionsGenerated ? (
          /* Resume Upload Section */
          <div className="mx-auto max-w-lg">
            <Card className="border-border">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Upload Your Resume</CardTitle>
                <CardDescription>
                  We'll generate interview questions based on your experience
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {!resumeUploaded ? (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-border bg-muted/50 p-8 transition-colors hover:border-primary hover:bg-muted"
                  >
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-foreground">Click to upload</p>
                      <p className="text-sm text-muted-foreground">PDF files only</p>
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{resumeName}</p>
                      <p className="text-sm text-muted-foreground">Ready to process</p>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                      <Check className="h-5 w-5 text-green-600" />
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleGenerateQuestions}
                  disabled={!resumeUploaded || generatingQuestions}
                  className="w-full"
                  size="lg"
                >
                  {generatingQuestions ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="mr-2 h-5 w-5" />
                      Generate Interview Questions
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Interview Section */
          <>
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
                {/* Resume Badge */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>Based on: {resumeName}</span>
                </div>

                {/* Question Card */}
                <Card className="border-border">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-primary" />
                        <CardTitle>Question {questionIndex + 1}</CardTitle>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {questionIndex + 1} of {resumeInterviewQuestions.length}
                      </span>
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
                    Skip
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
          </>
        )}
      </main>
    </div>
  )
}
