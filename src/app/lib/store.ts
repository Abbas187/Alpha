"use client"

import { useState, useEffect } from "react"

export interface TradingEntry {
  id: string
  date: string
  fees: number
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
        setEntries(JSON.parse(stored))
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

  const addEntry = (entry: Omit<TradingEntry, "id">) => {
    const newEntry = { ...entry, id: crypto.randomUUID() }
    setEntries((prev) => [newEntry, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
  }

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  return { entries, addEntry, deleteEntry, isLoaded }
}