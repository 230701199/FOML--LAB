import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Navigation } from "@/components/navigation"
import { Mic, FileText, MessageSquare, BarChart3, Zap, Shield, Target } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 py-24 md:py-32">
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-primary/10 blur-3xl" />
          </div>
          
          <div className="container mx-auto text-center">
            <div className="mx-auto max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
                <Zap className="h-4 w-4 text-primary" />
                <span>AI-Powered Speech Analysis</span>
              </div>
              
              <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-6xl text-balance">
                AI Speech Confidence Analyzer
              </h1>
              
              <p className="mb-10 text-lg text-muted-foreground md:text-xl text-balance">
                Analyze confidence in your voice for interviews and presentations. 
                Get instant feedback to improve your communication skills.
              </p>
              
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button size="lg" asChild className="min-w-[180px]">
                  <Link href="/analyze">
                    <Mic className="mr-2 h-5 w-5" />
                    Start Analysis
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="min-w-[180px] bg-transparent">
                  <Link href="/mock-interview">
                    <MessageSquare className="mr-2 h-5 w-5" />
                    Mock Interview
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="border-t border-border bg-card px-4 py-20">
          <div className="container mx-auto">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold text-foreground">
                Powerful Features
              </h2>
              <p className="text-muted-foreground">
                Everything you need to improve your speaking confidence
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-border bg-background">
                <CardHeader>
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Mic className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">Voice Analysis</CardTitle>
                  <CardDescription>
                    Record or upload audio and get instant confidence scoring with detailed feedback
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-border bg-background">
                <CardHeader>
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">Mock Interviews</CardTitle>
                  <CardDescription>
                    Practice with real interview questions and get feedback on each answer
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-border bg-background">
                <CardHeader>
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">Resume-Based Practice</CardTitle>
                  <CardDescription>
                    Upload your resume and practice answering questions tailored to your experience
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-border bg-background">
                <CardHeader>
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">Detailed Metrics</CardTitle>
                  <CardDescription>
                    Track your progress with confidence scores, issue detection, and improvement tips
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-border bg-background">
                <CardHeader>
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Target className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">Actionable Tips</CardTitle>
                  <CardDescription>
                    Receive personalized recommendations to improve your speaking skills
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-border bg-background">
                <CardHeader>
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-foreground">Private & Secure</CardTitle>
                  <CardDescription>
                    Your audio recordings are processed securely and never shared
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-4 py-20">
          <div className="container mx-auto">
            <Card className="overflow-hidden border-border bg-primary text-primary-foreground">
              <CardContent className="flex flex-col items-center p-10 text-center">
                <h2 className="mb-4 text-3xl font-bold">
                  Ready to Boost Your Confidence?
                </h2>
                <p className="mb-8 max-w-lg opacity-90">
                  Start practicing today and transform your interview and presentation skills
                </p>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/analyze">
                    Get Started Free
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border px-4 py-8">
          <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Mic className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">SpeakAI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built for confident communication
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
