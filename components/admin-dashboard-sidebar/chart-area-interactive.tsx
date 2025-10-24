"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"


import {
  Card,

  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"



export const description = "An interactive area chart"

const dummyEnrollmentsData = [
  { date: "2025-08-16", enrollments: 11 },
  { date: "2025-08-17", enrollments: 7 },
  { date: "2025-08-18", enrollments: 15 },
  { date: "2025-08-19", enrollments: 9 },
  { date: "2025-08-20", enrollments: 13 },
  { date: "2025-08-21", enrollments: 8 },
  { date: "2025-08-22", enrollments: 16 },
  { date: "2025-08-23", enrollments: 12 },
  { date: "2025-08-24", enrollments: 6 },
  { date: "2025-08-25", enrollments: 14 },
  { date: "2025-08-26", enrollments: 10 },
  { date: "2025-08-27", enrollments: 17 },
  { date: "2025-08-28", enrollments: 9 },
  { date: "2025-08-29", enrollments: 13 },
  { date: "2025-08-30", enrollments: 8 },
  { date: "2025-08-31", enrollments: 15 },
  { date: "2025-09-01", enrollments: 11 },
  { date: "2025-09-02", enrollments: 7 },
  { date: "2025-09-03", enrollments: 16 },
  { date: "2025-09-04", enrollments: 12 },
  { date: "2025-09-05", enrollments: 10 },
  { date: "2025-09-06", enrollments: 14 },
  { date: "2025-09-07", enrollments: 9 },
  { date: "2025-09-08", enrollments: 13 },
  { date: "2025-09-09", enrollments: 6 },
  { date: "2025-09-10", enrollments: 15 },
  { date: "2025-09-11", enrollments: 8 },
  { date: "2025-09-12", enrollments: 17 },
  { date: "2025-09-13", enrollments: 14 },
  { date: "2025-09-14", enrollments: 12 },
  { date: "2025-09-15", enrollments: 10 },
  { date: "2025-09-16", enrollments: 7 },
  { date: "2025-09-17", enrollments: 16 }
];


const chartConfig = {

  enrollments: {
    label: "Enrollments",
    color: "var(--chart-1)"
  }

} satisfies ChartConfig

interface ChartAreaInteractiveProps {
  data: { date: string, enrollment: number }[]
}

export function ChartAreaInteractive({ data }: ChartAreaInteractiveProps) {

  const totalEnrollmentsNumber = React.useMemo(
    () => data.reduce((acc, curr) => acc + curr.enrollment, 0),
    [data]
  );
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Total Enrollments</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">Total Enrollments for the last 30 days:{totalEnrollmentsNumber}</span>
          <span className="@[540px]/card:hidden">Last 30 Days: {totalEnrollmentsNumber}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-4">
        <ChartContainer config={chartConfig} className="aspect-auto h=[250ox] w-full" >

          <BarChart margin={{ left: 12, right: 12 }} data={data}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey={'date'} tickLine={false} axisLine={false} tickMargin={8} interval={'preserveStartEnd'} tickFormatter={(value) => {
              const date = new Date()
              return date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric"
              })
            }} />

            <ChartTooltip content={
              <ChartTooltipContent
                className="w=[150]px"
                labelFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString("en-Us", {
                    month: "short",
                    day: "numeric"
                  })
                }}
              />
            } />

            <Bar dataKey={"enrollments"} fill="var(--color-enrollments)" />
          </BarChart>
        </ChartContainer>

      </CardContent>
    </Card>
  )
}
