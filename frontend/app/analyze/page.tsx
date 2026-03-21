"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { AudioRecorder } from "@/components/audio-recorder"
import { ConfidenceDisplay } from "@/components/confidence-display"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, BarChart3, AlertTriangle } from "lucide-react"

type AnalysisResultApi = {
  label: string
  confidence_score: number
  probabilities: Record<string, number>
  feedback: string[]
}

export default function AnalyzePage() {
  const [audioBlob, setAudioBlob] = useState<Blob | File | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResultApi | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAudioReady = (blob: Blob | File | null) => {
    setAudioBlob(blob)
    setResult(null)
    setError(null)
  }

  const handleAnalyze = async () => {
    if (!audioBlob) return

    setAnalyzing(true)
    setError(null)

    try {
      // Ensure we always send a File to the backend
      const file =
        audioBlob instanceof File
          ? audioBlob
          : new File([audioBlob], "recording.wav", { type: "audio/wav" })

      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        let message = "Failed to analyze audio. Please try again."
        try {
          const data = await response.json()
          if (data?.detail) {
            message = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)
          }
        } catch {
          // ignore JSON parse errors
        }
        throw new Error(message)
      }

      const data = (await response.json()) as AnalysisResultApi
      setResult(data)
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error ? err.message : "Unexpected error while analyzing audio. Please try again."
      )
    } finally {
      setAnalyzing(false)
    }
  }

  const hasAudio = !!audioBlob

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-foreground">
            Audio Confidence Analysis
          </h1>
          <p className="text-muted-foreground">
            Record or upload your audio, send it to the AI model, and get confidence, probabilities, and feedback.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          {/* Left Column - Recording / Upload */}
          <div className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Record or Upload Audio</CardTitle>
                <CardDescription>
                  Speak naturally for up to 30 seconds (matching the ML model input) for best results.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AudioRecorder
                  onAudioReady={handleAudioReady}
                  disabled={analyzing}
                />
              </CardContent>
            </Card>

            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Analysis failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={!hasAudio || analyzing}
              className="w-full"
              size="lg"
            >
              {analyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing with AI model...
                </>
              ) : (
                <>
                  <BarChart3 className="mr-2 h-5 w-5" />
                  Analyze Confidence
                </>
              )}
            </Button>
          </div>

          {/* Right Column - Results */}
          <div>
            {result ? (
              <ConfidenceDisplay result={result} />
            ) : (
              <Card className="flex h-full min-h-[400px] items-center justify-center border-border border-dashed">
                <CardContent className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                    <BarChart3 className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="mb-2 text-lg font-medium text-foreground">
                    No Analysis Yet
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Record or upload audio and click &quot;Analyze Confidence&quot; to see your AI-powered results.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
