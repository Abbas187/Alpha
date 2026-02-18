"use client"

import { useState } from "react"
import { useTradingStore } from "@/app/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles, BrainCircuit, ShieldAlert, TrendingUp, Loader2, AlertCircle } from "lucide-react"
import { automatedTradingInsights, AutomatedTradingInsightsOutput } from "@/ai/flows/automated-trading-insights"
import { format, startOfMonth } from "date-fns"

export default function InsightsPage() {
  const { entries, isLoaded } = useTradingStore()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AutomatedTradingInsightsOutput | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generateInsights = async () => {
    if (entries.length === 0) {
      setError("Please add some trading data first to generate insights.")
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      // Aggregate Daily Data
      const dailyData = entries.slice(0, 30).map(e => ({
        date: e.date,
        totalFees: e.fees,
        totalIncome: e.income
      }))

      // Aggregate Monthly Data
      const monthlyMap = new Map<string, { totalFees: number, totalIncome: number }>()
      entries.forEach(e => {
        const monthKey = format(new Date(e.date), "yyyy-MM")
        const current = monthlyMap.get(monthKey) || { totalFees: 0, totalIncome: 0 }
        monthlyMap.set(monthKey, {
          totalFees: current.totalFees + e.fees,
          totalIncome: current.totalIncome + e.income
        })
      })

      const monthlyData = Array.from(monthlyMap.entries()).map(([month, stats]) => ({
        month,
        ...stats
      }))

      const output = await automatedTradingInsights({
        dailyData,
        monthlyData
      })

      setResult(output)
    } catch (err) {
      console.error(err)
      setError("Failed to generate AI insights. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary" />
            AI Trading Assistant
          </h1>
          <p className="text-muted-foreground">Analyze your alpha trading patterns using advanced Generative AI.</p>
        </div>
        <Button 
          size="lg" 
          onClick={generateInsights} 
          disabled={loading || entries.length === 0}
          className="shadow-lg shadow-primary/20"
        >
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
          Generate Analysis
        </Button>
      </div>

      {error && (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6 flex items-center gap-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p className="font-medium">{error}</p>
          </CardContent>
        </Card>
      )}

      {result ? (
        <div className="grid gap-6">
          <Card className="border-l-4 border-l-primary shadow-md">
            <CardHeader className="flex flex-row items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle>Spending & Profitability Insights</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {result.insights}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent shadow-md">
            <CardHeader className="flex flex-row items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              <CardTitle>Strategic Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {result.recommendations}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-destructive shadow-md">
            <CardHeader className="flex flex-row items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              <CardTitle>Identified Financial Risks</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {result.financialRisks}
            </CardContent>
          </Card>
        </div>
      ) : !loading && (
        <div className="flex flex-col items-center justify-center py-20 bg-muted/30 rounded-2xl border-2 border-dashed border-muted">
          <BrainCircuit className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
          <h2 className="text-xl font-medium text-muted-foreground">No analysis yet</h2>
          <p className="text-muted-foreground mb-6">Click the button above to let the AI analyze your data.</p>
        </div>
      )}

      {loading && (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <div className="p-6 space-y-4">
                <div className="h-6 w-1/4 bg-muted rounded"></div>
                <div className="space-y-2">
                  <div className="h-4 w-full bg-muted rounded"></div>
                  <div className="h-4 w-5/6 bg-muted rounded"></div>
                  <div className="h-4 w-4/6 bg-muted rounded"></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}