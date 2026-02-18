"use client"

import { useState, useEffect } from "react"

export interface TradingEntry {
  id: string
  date: string
  accountFees: number[] // Fees for each individual account
  fees: number // Total fees (sum of accountFees)
  income: number
  notes?: string
}

const STORAGE_KEY = "alphatrack_entries"

export function useTradingStore() {
  const [entries, setEntries] = useState<TradingEntry[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        // Migration: Ensure old entries have accountFees
        const migrated = parsed.map((e: any) => ({
          ...e,
          accountFees: e.accountFees || [e.fees || 0, 0, 0, 0],
          fees: e.fees || (e.accountFees ? e.accountFees.reduce((a: number, b: number) => a + b, 0) : 0)
        }))
        setEntries(migrated)
      } catch (e) {
        console.error("Failed to parse stored entries", e)
      }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    }
  }, [entries, isLoaded])

  const addEntry = (entry: Omit<TradingEntry, "id" | "fees">) => {
    const totalFees = entry.accountFees.reduce((sum, f) => sum + (f || 0), 0)
    const newEntry: TradingEntry = { 
      ...entry, 
      id: crypto.randomUUID(),
      fees: totalFees 
    }
    setEntries((prev) => [newEntry, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
  }

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  return { entries, addEntry, deleteEntry, isLoaded }
}
