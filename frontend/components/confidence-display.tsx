"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, Lightbulb, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import type { AnalysisResult } from "@/lib/data"

interface ConfidenceDisplayProps {
  result: AnalysisResult
}

export function ConfidenceDisplay({ result }: ConfidenceDisplayProps) {
  const { confidenceScore, confidenceLabel, issues, tips } = result

  const getScoreColor = () => {
    if (confidenceScore >= 80) return "text-green-600"
    if (confidenceScore >= 60) return "text-amber-600"
    return "text-red-600"
  }

  const getProgressColor = () => {
    if (confidenceScore >= 80) return "bg-green-500"
    if (confidenceScore >= 60) return "bg-amber-500"
    return "bg-red-500"
  }

  const getLabelBg = () => {
    if (confidenceLabel === "High") return "bg-green-100 text-green-700 border-green-200"
    if (confidenceLabel === "Medium") return "bg-amber-100 text-amber-700 border-amber-200"
    return "bg-red-100 text-red-700 border-red-200"
  }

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
                strokeDasharray={`${(confidenceScore / 100) * 352} 352`}
                className={cn(
                  confidenceScore >= 80 ? "text-green-500" :
                  confidenceScore >= 60 ? "text-amber-500" : "text-red-500"
                )}
                strokeLinecap="round"
              />
            </svg>
            <span className={cn("text-4xl font-bold", getScoreColor())}>
              {confidenceScore}
            </span>
          </div>
          
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium",
              getLabelBg()
            )}
          >
            <TrendingUp className="h-4 w-4" />
            {confidenceLabel} Confidence
          </span>

          <div className="w-full space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overall Score</span>
              <span className="font-medium text-foreground">{confidenceScore}/100</span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all duration-500", getProgressColor())}
                style={{ width: `${confidenceScore}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issues Card */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Issues Detected
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {issues.map((issue, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-medium">
                  {index + 1}
                </span>
                {issue}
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
            {tips.map((tip, index) => (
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
