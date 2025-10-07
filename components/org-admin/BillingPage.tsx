"use client";

import React from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "./ui/card";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { CheckCircle2, Download, XCircle } from "lucide-react";
import { useUser } from "@clerk/nextjs";

// Define the correct structure for the features object
interface PlanFeatures {
  maxInterviews: number;
  maxDuration: number;
  maxPersonalisedInterviews: number;
  feedbackType: string;
  includeResumeScorer: boolean;
  includePractice: boolean;
}

// Define the structure of the props the component will receive
interface BillingProps {
  planName: string;
  planStatus: string;
  pendingAmount: number;
  features: PlanFeatures; // 👈 Correct type is now an object
  paymentHistory: any[];
  endDate?: string | null;
}

export const BillingPage = ({
  planName,
  planStatus,
  pendingAmount,
  features,
  paymentHistory,
  endDate,
}: BillingProps) => {
  const { user } = useUser();
  // features = Array.isArray(features) ? features : [];

  // Helper to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const handlePayment = async () => {
    if (pendingAmount <= 0) return;

    try {
      // Step 1: Create Razorpay Order via API
      const response = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: pendingAmount, planName }), // include planName
      });

      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Failed to create order.");

      const { orderId } = data;

      const amount = 1 * 100; // Convert to paise

      // Step 2: Configure Razorpay options
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        currency: "INR",
        name: "Heloq AI - Business",
        description: `Payment for ${planName}`,
        order_id: orderId,
        prefill: {
          name: user?.fullName || "",
          email: user?.primaryEmailAddress?.emailAddress || "",
        },
        theme: {
          color: "#6B21A8",
        },
      };

      // Step 3: Open Razorpay widget
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment failed. Please try again.");
    }
  };

  return (
    <div className="space-y-8 theme-text">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Plan & Billing
        </h1>
        <p className="mt-1 text-slate-600 dark:text-gray-400">
          Manage your subscription and view payment history.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Current Plan: {planName}</CardTitle>
              <CardDescription>
                Your subscription is currently{" "}
                <span className="font-semibold capitalize">{planStatus}</span>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              {/* Updated to display features from the object */}
              {features ? (
                <ul className="space-y-3 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
                    {features.maxInterviews} interviews / month
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Up to{" "}
                    {features.maxDuration} minutes per interview
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
                    {features.maxPersonalisedInterviews} personalised interviews
                  </li>
                  <li className="flex items-center gap-2">
                    {features.includeResumeScorer ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                    )}
                    Resume Scorer
                  </li>
                  <li className="flex items-center gap-2">
                    {features.includePractice ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                    )}
                    Practice Mode
                  </li>
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Feature details not available.
                </p>
              )}
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-2 border-t pt-6">
              {planStatus === "pending" ? (
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  Please complete payment of <strong>₹{pendingAmount}</strong>{" "}
                  to activate your plan.
                </p>
              ) : endDate ? (
                <p className="text-sm text-muted-foreground">
                  Plan renews on{" "}
                  {new Date(endDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                  .
                </p>
              ) : null}
              <Button
                onClick={handlePayment}
                disabled={planStatus !== "pending"}
              >
                {planStatus === "pending" ? "Complete Payment" : "Upgrade Plan"}
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Billing History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <span className="sr-only">Download</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentHistory.length > 0 ? (
                    paymentHistory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {item.invoiceId || "N/A"}
                        </TableCell>
                        <TableCell>
                          {item.date
                            ? new Date(item.date).toLocaleDateString()
                            : "N/A"}
                        </TableCell>
                        <TableCell>{formatCurrency(item.amount)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.status === "Paid" ? "default" : "secondary"
                            }
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={!item.invoiceUrl}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground"
                      >
                        No payment history found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
