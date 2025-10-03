// app/components/ReportsPage.tsx
"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "./ui/card";
import { Button } from "./ui/button";
import { Calendar as CalendarIcon, FileDown, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { DateRangePicker, addToast } from "@heroui/react";
import {
  CalendarDate,
  CalendarDateTime,
  ZonedDateTime,
} from "@internationalized/date";
import { error } from "pdf-lib/cjs/utils/errors";

/**
 * DateValue is what @heroui/react's DateRangePicker uses internally:
 * CalendarDate | CalendarDateTime | ZonedDateTime
 */
type DateValue = CalendarDate | CalendarDateTime | ZonedDateTime;
type HeroRange = { start: DateValue | null; end: DateValue | null } | null;

export const ReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<HeroRange>(null);
  const [isCsvDownloading, setIsCsvDownloading] = useState(false);
  const [isPdfDownloading, setIsPdfDownloading] = useState(false);

  // Convert HeroUI/@internationalized/date value -> JS Date (best-effort)
  const toJSDate = (val: DateValue | null): Date | null => {
    if (!val) return null;
    const v: any = val;

    // CalendarDate has { year, month, day }
    // CalendarDateTime adds hour/minute/second
    // ZonedDateTime may include timezone fields as well
    const year = v.year ?? v.getYear?.();
    const month = v.month ?? v.getMonth?.(); // months in CalendarDate are 1..12
    const day = v.day ?? v.getDate?.();
    const hour = v.hour ?? v.hour ?? 0;
    const minute = v.minute ?? 0;
    const second = v.second ?? 0;

    if (
      typeof year === "number" &&
      typeof month === "number" &&
      typeof day === "number"
    ) {
      // CalendarDate uses 1-based month -> JS Date is 0-based
      return new Date(
        year,
        month - 1,
        day,
        hour ?? 0,
        minute ?? 0,
        second ?? 0
      );
    }

    // Fallback: try to coerce to Date (string or number)
    try {
      const maybe = new Date(String(v));
      if (!isNaN(maybe.getTime())) return maybe;
    } catch {
      // ignore
    }
    return null;
  };

  const handleDownloadPdf = async () => {
    setIsPdfDownloading(true);
    try {
      const response = await fetch("/api/org-admin/reports/quota-summary", {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to generate PDF report.");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `quota-summary.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert((error as Error).message);
    } finally {
      setIsPdfDownloading(false);
    }
  };

  const handleDownloadCsv = async () => {
    if (!dateRange?.start || !dateRange?.end) {
      alert("Please select a date range first.");
      return;
    }
    setIsCsvDownloading(true);
    try {
      const startJS = toJSDate(dateRange.start);
      const endJS = toJSDate(dateRange.end);
      if (!startJS || !endJS) throw new Error("Invalid dates selected.");

      const response = await fetch("/api/org-admin/reports/user-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // send ISO strings to backend (safe & timezone-aware)
          startDate: startJS.toISOString(),
          endDate: endJS.toISOString(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        addToast({
          title: "Error",
          description: errorData.error || "Failed to generate report.",
          color: "danger",
        });
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `user-activity-${format(new Date(), "yyyy-MM-dd")}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      addToast({
        title: "Downloaded",
        description: "CSV report generated successfully",
        color: "success",
      });
    } catch (error) {
      console.error(error);
      addToast({
        title: "Error",
        description: (error as Error).message,
        color: "danger",
      });
    } finally {
      setIsCsvDownloading(false);
    }
  };

  return (
    <div className="space-y-8 theme-text">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Reports & Exports
        </h1>
        <p className="mt-1 text-slate-600 dark:text-gray-400">
          Generate and download activity and usage reports.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Activity Report</CardTitle>
            <CardDescription>
              Export a detailed CSV of all user activity for the selected
              period.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DateRangePicker
              value={dateRange as any}
              onChange={(val: any) => setDateRange(val as HeroRange)}
              className="max-w-xs"
              label="Select date range"
            />
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleDownloadCsv}
              disabled={
                isCsvDownloading || !dateRange?.start || !dateRange?.end
              }
            >
              {isCsvDownloading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="mr-2 h-4 w-4" />
              )}
              Generate & Download CSV
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quota Usage Summary</CardTitle>
            <CardDescription>
              Download a high-level PDF summary of your organization's current
              quota consumption.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This report includes your current plan, user seats, and interview
              usage totals.
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={handleDownloadPdf} disabled={isPdfDownloading}>
              {isPdfDownloading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="mr-2 h-4 w-4" />
              )}
              Download PDF Summary
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default ReportsPage;
