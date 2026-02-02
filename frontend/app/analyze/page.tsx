"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { AudioRecorder } from "@/components/audio-recorder"
import { ConfidenceDisplay } from "@/components/confidence-display"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { generateAnalysisResult, type AnalysisResult } from "@/lib/data"
import { Loader2, BarChart3 } from "lucide-react"

export default function AnalyzePage() {
  const [audioReady, setAudioReady] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const handleAudioReady = (audioBlob: Blob | null) => {
    setAudioReady(audioBlob !== null)
    if (!audioBlob) {
      setResult(null)
    }
  }

  const handleAnalyze = async () => {
    setAnalyzing(true)
    // Simulate ML model processing
    await new Promise((resolve) => setTimeout(resolve, 2500))
    const analysisResult = generateAnalysisResult()
    setResult(analysisResult)
    setAnalyzing(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-foreground">
            Audio Analysis
          </h1>
          <p className="text-muted-foreground">
            Record or upload your audio to analyze speaking confidence
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          {/* Left Column - Recording */}
          <div className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Record or Upload Audio</CardTitle>
                <CardDescription>
                  Speak naturally for 30 seconds to 2 minutes for best results
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AudioRecorder
                  onAudioReady={handleAudioReady}
                  disabled={analyzing}
                />
              </CardContent>
            </Card>

            <Button
              onClick={handleAnalyze}
              disabled={!audioReady || analyzing}
              className="w-full"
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
                    Record or upload audio and click analyze to see your results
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
