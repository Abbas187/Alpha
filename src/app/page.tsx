"use client"

import { useState } from "react"
import { useTradingStore } from "@/app/lib/store"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { TrendingUp, Wallet, ArrowDownRight, ArrowUpRight, DollarSign, Loader2, BarChart3, CalendarDays, Plus, CalendarIcon } from "lucide-react"
import { PerformanceChart } from "@/components/performance-chart"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter as DialogFooterUI,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function Dashboard() {
  const { entries, addEntry, isLoaded } = useTradingStore()
  const { toast } = useToast()

  // Form State for Quick Add
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [accFees, setAccFees] = useState<string[]>(["", "", "", ""])
  const [income, setIncome] = useState("")
  const [notes, setNotes] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const handleFeeChange = (index: number, value: string) => {
    const newFees = [...accFees]
    newFees[index] = value
    setAccFees(newFees)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const feesArray = accFees.map(f => parseFloat(f) || 0)
    const totalFees = feesArray.reduce((a, b) => a + b, 0)

    if (totalFees === 0 && !income) {
      toast({
        title: "Missing fields",
        description: "Please enter at least some fees or income.",
        variant: "destructive"
      })
      return
    }

    addEntry({
      date,
      accountFees: feesArray,
      income: parseFloat(income) || 0,
      notes
    })

    setAccFees(["", "", "", ""])
    setIncome("")
    setNotes("")
    setIsDialogOpen(false)
    
    toast({
      title: "Entry added",
      description: `Successfully added session for ${date}`,
    })
  }

  const today = new Date().toISOString().split('T')[0]
  const todayEntries = entries.filter(e => e.date === today)
  const todayFees = todayEntries.reduce((sum, e) => sum + e.fees, 0)
  const todayIncome = todayEntries.reduce((sum, e) => sum + e.income, 0)
  const todayNet = todayIncome - todayFees

  const currentMonth = format(new Date(), "yyyy-MM")
  const monthlyEntries = entries.filter(e => e.date.startsWith(currentMonth))
  const monthlyFees = monthlyEntries.reduce((sum, e) => sum + e.fees, 0)
  const monthlyIncome = monthlyEntries.reduce((sum, e) => sum + e.income, 0)
  const monthlyNet = monthlyIncome - monthlyFees

  const stats = [
    {
      name: "Today's Profit (Net)",
      value: `$${todayNet.toLocaleString()}`,
      sub: `${todayNet >= 0 ? 'Gain' : 'Loss'} today after fees`,
      icon: TrendingUp,
      trend: todayNet >= 0 ? "up" : "down",
      color: todayNet >= 0 ? "text-accent" : "text-destructive"
    },
    {
      name: "Monthly Gross Income",
      value: `$${monthlyIncome.toLocaleString()}`,
      sub: "Total income this month",
      icon: BarChart3,
      trend: "neutral",
      color: "text-accent"
    },
    {
      name: "Monthly Net Profit",
      value: `$${monthlyNet.toLocaleString()}`,
      sub: "After all account fees",
      icon: Wallet,
      trend: monthlyNet >= 0 ? "up" : "down",
      color: monthlyNet >= 0 ? "text-accent" : "text-destructive"
    },
    {
      name: "Total Cost Occurred (in USDT)",
      value: `$${entries.reduce((sum, e) => sum + e.fees, 0).toLocaleString()}`,
      sub: "All-time accumulated fees",
      icon: DollarSign,
      trend: "neutral",
      color: "text-destructive"
    }
  ]

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Trading Overview</h1>
          <p className="text-muted-foreground">Monitor your Alpha trading performance and fees.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-4 w-4" />
              Quick Log Daily Cost
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Input Daily Cost</DialogTitle>
              <CardDescription>Enter fees for up to 4 Binance accounts and total income.</CardDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <div className="relative">
                  <Input 
                    type="date" 
                    id="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    className="pl-10"
                  />
                  <CalendarIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {accFees.map((fee, idx) => (
                  <div key={idx} className="space-y-2">
                    <Label htmlFor={`acc-${idx}`}>Account {idx + 1} Cost</Label>
                    <Input 
                      type="number" 
                      step="0.01" 
                      id={`acc-${idx}`}
                      placeholder="0.00" 
                      value={fee} 
                      onChange={(e) => handleFeeChange(idx, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="income">Total Income ($)</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  id="income" 
                  placeholder="0.00" 
                  value={income} 
                  onChange={(e) => setIncome(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Input 
                  id="notes" 
                  placeholder="Strategy notes..." 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <DialogFooterUI>
                <Button type="submit" className="w-full">Save Daily Stats</Button>
              </DialogFooterUI>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <stat.icon className={cn("h-4 w-4", stat.color)} />
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-bold", stat.color)}>{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="md:col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Profit Performance</CardTitle>
            <CardDescription>Income vs Fees over time</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <PerformanceChart data={entries.slice(0, 15).reverse()} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">Recent Transactions</CardTitle>
            <CardDescription>Last 3 trading sessions</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="space-y-6">
              {entries.slice(0, 3).map((entry) => (
                <div key={entry.id} className="flex items-center">
                  <div className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full",
                    entry.income >= entry.fees ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                  )}>
                    {entry.income >= entry.fees ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                  </div>
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{format(new Date(entry.date), "MMM dd, yyyy")}</p>
                    <p className="text-xs text-muted-foreground">Fees: ${entry.fees.toLocaleString()}</p>
                  </div>
                  <div className={cn(
                    "ml-auto font-bold",
                    entry.income >= entry.fees ? "text-accent" : "text-destructive"
                  )}>
                    {entry.income >= entry.fees ? "+" : ""}${(entry.income - entry.fees).toLocaleString()}
                  </div>
                </div>
              ))}
              {entries.length === 0 && (
                <div className="text-center py-8 text-muted-foreground italic">
                  No records found.
                </div>
              )}
            </div>
          </CardContent>
          {entries.length > 0 && (
            <CardFooter className="pt-4 border-t">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full text-xs" size="sm">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    View Monthly History
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Monthly Records ({format(new Date(), "MMMM yyyy")})</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-4 py-4">
                      {monthlyEntries.map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                          <div>
                            <p className="text-sm font-semibold">{format(new Date(entry.date), "MMM dd, yyyy")}</p>
                            <p className="text-xs text-muted-foreground">Costs: ${entry.fees.toLocaleString()}</p>
                          </div>
                          <div className={cn(
                            "text-sm font-bold",
                            entry.income >= entry.fees ? "text-accent" : "text-destructive"
                          )}>
                            {entry.income >= entry.fees ? "+" : ""}${(entry.income - entry.fees).toLocaleString()}
                          </div>
                        </div>
                      ))}
                      {monthlyEntries.length === 0 && (
                        <p className="text-center text-muted-foreground py-4">No records for this month.</p>
                      )}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  )
}
