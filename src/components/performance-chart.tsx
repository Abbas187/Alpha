"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XValue, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TradingEntry } from "@/app/lib/store"
import { format } from "date-fns"

interface PerformanceChartProps {
  data: TradingEntry[]
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  const chartConfig = {
    income: {
      label: "Income",
      color: "hsl(var(--accent))",
    },
    fees: {
      label: "Fees",
      color: "hsl(var(--destructive))",
    },
  }

  const formattedData = data.map(item => ({
    ...item,
    formattedDate: format(new Date(item.date), "MM/dd")
  }))

  return (
    <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
      <BarChart data={formattedData}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
        <XAxis
          dataKey="formattedDate"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          fontSize={12}
        />
        <YAxis 
          tickLine={false}
          axisLine={false}
          fontSize={12}
          tickFormatter={(value) => `$${value}`}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="income" fill="var(--color-income)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="fees" fill="var(--color-fees)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
