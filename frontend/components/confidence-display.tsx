~"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Lightbulb, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConfidenceDisplayProps {
  result: {
    label: string
    confidence_score: number
    probabilities: Record<string, number>
    feedback: string[]
  }
}

export function ConfidenceDisplay({ result }: ConfidenceDisplayProps) {
  const { label, confidence_score, probabilities, feedback } = result

  const getScoreColor = () => {
    if (confidence_score >= 80) return "text-green-600"
    if (confidence_score >= 60) return "text-amber-600"
    return "text-red-600"
  }

  const getProgressColor = () => {
    if (confidence_score >= 80) return "bg-green-500"
    if (confidence_score >= 60) return "bg-amber-500"
    return "bg-red-500"
  }

  const getLabelBg = () => {
    if (confidence_score >= 80) return "bg-green-100 text-green-700 border-green-200"
    if (confidence_score >= 60) return "bg-amber-100 text-amber-700 border-amber-200"
    return "bg-red-100 text-red-700 border-red-200"
  }

  const formattedLabel = label.charAt(0).toUpperCase() + label.slice(1)

  const probabilityEntries = Object.entries(probabilities).sort(
    (a, b) => b[1] - a[1]
  )

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <Card className="border-border">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-lg text-muted-foreground font-medium">
            Confidence Score
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 pt-0">
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg className="absolute h-full w-full -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-muted"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={`${(confidence_score / 100) * 352} 352`}
                className={cn(
                  confidence_score >= 80 ? "text-green-500" :
                  confidence_score >= 60 ? "text-amber-500" : "text-red-500"
                )}
                strokeLinecap="round"
              />
            </svg>
            <span className={cn("text-4xl font-bold", getScoreColor())}>
              {confidence_score}
            </span>
          </div>
          
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium",
              getLabelBg()
            )}
          >
            <TrendingUp className="h-4 w-4" />
            {formattedLabel} Confidence
          </span>

          <div className="w-full space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overall Score</span>
              <span className="font-medium text-foreground">{confidence_score}/100</span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all duration-500", getProgressColor())}
                style={{ width: `${confidence_score}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Probabilities Card */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Confidence Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {probabilityEntries.map(([probLabel, probValue]) => (
              <li
                key={probLabel}
                className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm text-foreground"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {probLabel.charAt(0).toUpperCase() + probLabel.slice(1)}
                  </span>
                  <span className="text-muted-foreground">
                    {(probValue * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      probLabel === label
                        ? getProgressColor()
                        : "bg-primary/40"
                    )}
                    style={{ width: `${probValue * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="h-5 w-5 text-primary" />
            Actionable Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {feedback.map((tip, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-lg bg-primary/5 p-3 text-sm text-foreground"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-medium text-primary">
                  {index + 1}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
