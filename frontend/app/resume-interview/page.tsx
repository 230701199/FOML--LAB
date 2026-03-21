"use client"

import React from "react"

import { useState, useRef } from "react"
import { Navigation } from "@/components/navigation"
import { AudioRecorder } from "@/components/audio-recorder"
import { ConfidenceDisplay } from "@/components/confidence-display"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, BarChart3, RefreshCw, MessageSquare, FileText, Upload, ChevronRight, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription } from "@/components/ui/alert"

type AnalysisResultApi = {
  label: string
  confidence_score: number
  probabilities: Record<string, number>
  feedback: string[]
}

interface AnswerResult {
  question: string
  result: AnalysisResultApi
}

type ResumeQuestionsResponse = {
  summary: string
  focus_areas: string[]
  questions: string[]
}

export default function ResumeInterviewPage() {
  const [resumeUploaded, setResumeUploaded] = useState(false)
  const [resumeName, setResumeName] = useState("")
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [generatingQuestions, setGeneratingQuestions] = useState(false)
  const [questionsGenerated, setQuestionsGenerated] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState("")
  const [questionIndex, setQuestionIndex] = useState(0)
  const [questions, setQuestions] = useState<string[]>([])
  const [summary, setSummary] = useState("")
  const [focusAreas, setFocusAreas] = useState<string[]>([])

  const [audioBlob, setAudioBlob] = useState<Blob | File | null>(null)
  const [audioReady, setAudioReady] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [currentResult, setCurrentResult] = useState<AnalysisResultApi | null>(null)
  const [answerHistory, setAnswerHistory] = useState<AnswerResult[]>([])
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === "application/pdf") {
      setResumeName(file.name)
      setResumeFile(file)
      setResumeUploaded(true)
      setError(null)
    } else if (file) {
      setError("Please upload a PDF file.")
    }
  }

  const handleGenerateQuestions = async () => {
    if (!resumeFile) return

    setGeneratingQuestions(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", resumeFile)

      const res = await fetch("http://127.0.0.1:8000/resume/questions", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        let message = "Failed to generate questions from resume."
        try {
          const data = await res.json()
          if (data?.detail) {
            message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)
          }
        } catch {
          // ignore
        }
        throw new Error(message)
      }

      const data = (await res.json()) as ResumeQuestionsResponse
      setSummary(data.summary)
      setFocusAreas(data.focus_areas || [])
      setQuestions(data.questions || [])

      if (data.questions && data.questions.length > 0) {
        setCurrentQuestion(data.questions[0])
        setQuestionIndex(0)
        setQuestionsGenerated(true)
      } else {
        throw new Error("Gemini did not return any questions.")
      }
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : "Unexpected error while generating questions.")
    } finally {
      setGeneratingQuestions(false)
    }
  }

  const handleAudioReady = (blob: Blob | File | null) => {
    setAudioBlob(blob)
    setAudioReady(!!blob)
    if (!blob) {
      setCurrentResult(null)
    }
  }

  const handleAnalyze = async () => {
    if (!audioBlob) return

    setAnalyzing(true)
    setError(null)

    try {
      const file =
        audioBlob instanceof File
          ? audioBlob
          : new File([audioBlob], "answer.wav", { type: "audio/wav" })

      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        let message = "Failed to analyze answer audio."
        try {
          const data = await res.json()
          if (data?.detail) {
            message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)
          }
        } catch {
          // ignore
        }
        throw new Error(message)
      }

      const analysisResult = (await res.json()) as AnalysisResultApi
      setCurrentResult(analysisResult)
      setAnswerHistory((prev) => [
        { question: currentQuestion, result: analysisResult },
        ...prev,
      ])
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : "Unexpected error while analyzing answer.")
    } finally {
      setAnalyzing(false)
    }
  }

  const handleNextQuestion = () => {
    if (!questions.length) return
    const nextIndex = (questionIndex + 1) % questions.length
    setQuestionIndex(nextIndex)
    setCurrentQuestion(questions[nextIndex])
    setCurrentResult(null)
    setAudioReady(false)
    setAudioBlob(null)
  }

  const averageScore = answerHistory.length > 0
    ? Math.round(answerHistory.reduce((sum, a) => sum + a.result.confidence_score, 0) / answerHistory.length)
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
            Upload your resume and let AI generate tailored interview questions from your experience.
          </p>
        </div>

        {error && (
          <div className="mx-auto mb-6 max-w-3xl">
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}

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

            {summary && (
              <div className="mx-auto mb-8 max-w-3xl text-left">
                <Card className="border-border">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <ChevronRight className="h-4 w-4 text-primary" />
                      Resume Summary & Focus Areas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-foreground">{summary}</p>
                    {focusAreas.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          Focus Areas
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {focusAreas.map((area, idx) => (
                            <span
                              key={idx}
                              className="rounded-full bg-primary/5 px-3 py-1 text-xs text-primary border border-primary/20"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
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
                        {questionIndex + 1} of {questions.length}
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
