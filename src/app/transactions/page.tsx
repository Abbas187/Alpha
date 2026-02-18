"use client"

import { useState } from "react"
import { useTradingStore, TradingEntry } from "@/app/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, CalendarIcon, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"

export default function TransactionsPage() {
  const { entries, addEntry, deleteEntry, isLoaded } = useTradingStore()
  const { toast } = useToast()
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [fees, setFees] = useState("")
  const [income, setIncome] = useState("")
  const [notes, setNotes] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fees || !income) {
      toast({
        title: "Missing fields",
        description: "Please enter both fees and income.",
        variant: "destructive"
      })
      return
    }

    addEntry({
      date,
      fees: parseFloat(fees),
      income: parseFloat(income),
      notes
    })

    setFees("")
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
        <p className="text-muted-foreground">Log your daily Binance Alpha trading fees and income.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-1 shadow-sm h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Add Daily Entry
            </CardTitle>
            <CardDescription>Record a new trading session.</CardDescription>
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
              <div className="space-y-2">
                <Label htmlFor="income">Income ($)</Label>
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
                <Label htmlFor="fees">Trading Fees ($)</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  id="fees" 
                  placeholder="0.00" 
                  value={fees} 
                  onChange={(e) => setFees(e.target.value)}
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
              <Button type="submit" className="w-full">Save Entry</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle>History</CardTitle>
            <CardDescription>All recorded trading activities.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Income</TableHead>
                  <TableHead>Fees</TableHead>
                  <TableHead>Net</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id} className="group">
                    <TableCell className="font-medium">{format(new Date(entry.date), "MMM dd, yyyy")}</TableCell>
                    <TableCell className="text-accent">${entry.income.toLocaleString()}</TableCell>
                    <TableCell className="text-primary">${entry.fees.toLocaleString()}</TableCell>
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
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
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