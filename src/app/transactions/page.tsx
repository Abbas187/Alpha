"use client"

import { useState } from "react"
import { useTradingStore, TradingEntry } from "@/app/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, CalendarIcon, Loader2, Wallet } from "lucide-react"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function TransactionsPage() {
  const { entries, addEntry, deleteEntry, isLoaded } = useTradingStore()
  const { toast } = useToast()
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [accFees, setAccFees] = useState<string[]>(["", "", "", ""])
  const [income, setIncome] = useState("")
  const [notes, setNotes] = useState("")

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
    
    toast({
      title: "Entry added",
      description: `Successfully added session for ${date}`,
    })
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline text-primary">Data Management</h1>
        <p className="text-muted-foreground">Log your daily Binance Alpha trading fees (across up to 4 accounts) and income.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-1 shadow-sm h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Add Daily Entry
            </CardTitle>
            <CardDescription>Record expenses for each Binance account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                    <Label htmlFor={`acc-${idx}`}>Account {idx + 1} Fees</Label>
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
              <Button type="submit" className="w-full">Save Daily Stats</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle>History</CardTitle>
            <CardDescription>Breakdown of fees across your Binance accounts.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Fee Breakdown (Acc 1-4)</TableHead>
                  <TableHead>Total Fees</TableHead>
                  <TableHead>Income</TableHead>
                  <TableHead>Net Profit</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id} className="group">
                    <TableCell className="font-medium">{format(new Date(entry.date), "MMM dd")}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 text-[10px] font-mono">
                        {entry.accountFees.map((f, i) => (
                          <span key={i} className={cn(
                            "px-1 rounded bg-muted border",
                            f > 0 ? "text-destructive border-destructive/20" : "text-muted-foreground opacity-40"
                          )}>
                            ${f.toFixed(1)}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-destructive font-medium">${entry.fees.toLocaleString()}</TableCell>
                    <TableCell className="text-accent font-medium">${entry.income.toLocaleString()}</TableCell>
                    <TableCell className={entry.income >= entry.fees ? "text-accent font-bold" : "text-destructive font-bold"}>
                      ${(entry.income - entry.fees).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deleteEntry(entry.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {entries.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
