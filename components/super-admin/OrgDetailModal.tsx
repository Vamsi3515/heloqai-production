"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { useEffect, useState } from "react";

interface OrgDetailModalProps {
  org: any;
  isOpen: boolean;
  setIsOpenAction: (open: boolean) => void;
}

const OrgDetailModal: React.FC<OrgDetailModalProps> = ({ org, isOpen, setIsOpenAction }) => {
  if (!org) return null;

  const [showPayments, setShowPayments] = useState(false);

  useEffect(() => {
    console.log("OrgDetailModal org prop:", org);
  }, [org]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpenAction}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{org.orgName}</DialogTitle>
          <DialogDescription>Admin: {org.admin.email}</DialogDescription>
        </DialogHeader>

        {/* --- Org ID --- */}
        <div className="mb-2 text-xs text-muted-foreground">Org ID: <span className="font-mono">{org.orgId}</span></div>

        {/* --- Main Details --- */}
        <div className="grid gap-4 pt-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">Status</span>
            <div className="col-span-2">
              <Badge variant={org.activePlan.planStatus === 'active' ? 'secondary' : 'destructive'}>
                {org.activePlan.planStatus}
              </Badge>
            </div>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">Plan</span>
            <span className="col-span-2 font-semibold">{org.activePlan.planName}</span>
          </div>
          {org.activePlan.planStatus === 'pending' && (
             <div className="grid grid-cols-3 items-center gap-4">
                <span className="text-sm font-medium text-muted-foreground">Pending Amount</span>
                <span className="col-span-2 font-semibold text-yellow-500">₹{org.activePlan.pendingAmount}</span>
            </div>
          )}
        </div>

        {/* --- Usage Quotas --- */}
        <div className="grid gap-4 pt-4 border-t">
           <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">Interview Quota</span>
            <span className="col-span-2 font-mono">{org.interviewsUsed} / {org.activePlan.features.maxInterviews}</span>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">User Seats</span>
            <span className="col-span-2 font-mono">{org.usersCount} / {org.activePlan.maxUsers}</span>
          </div>
        </div>

        {/* --- Payments Collapsible Section --- */}
        <div className="pt-4 border-t">
          <button
            type="button"
            className="flex items-center gap-2 text-sm font-medium text-purple-700 hover:text-purple-900 focus:outline-none"
            onClick={() => setShowPayments((prev) => !prev)}
          >
            <span>{showPayments ? "▼" : "▶"}</span>
            Payments
          </button>
          {showPayments && (
            <div className="mt-2 space-y-2">
              {org.payment && org.payment.length > 0 ? (
                org.payment.map((pay: any, idx: number) => (
                  <div key={idx} className="p-2 border rounded-md bg-slate-50">
                    <div className="text-xs text-muted-foreground">Date: {pay.purchasedAt ? new Date(pay.purchasedAt).toLocaleString() : "N/A"}</div>
                    <div className="font-semibold">Amount: ₹{pay.amount}</div>
                    <div className="text-xs">Status: {pay.status}</div>
                    <div className="text-xs">Plan: {pay.planName}</div>
                    {pay.razorpayPaymentId && <div className="text-xs">Razorpay ID: {pay.razorpayPaymentId}</div>}
                  </div>
                ))
              ) : (
                <div className="text-xs text-muted-foreground">No payments found.</div>
              )}
            </div>
          )}
        </div>

        {/* --- Dates & Joining Info --- */}
        <div className="grid gap-4 pt-4 border-t">
           <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">Date Created</span>
            <span className="col-span-2 text-xs">{new Date(org.createdAt).toLocaleString()}</span>
          </div>
           <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">Plan End Date</span>
            <span className="col-span-2 text-xs">{org.activePlan.endDate ? new Date(org.activePlan.endDate).toLocaleDateString() : 'N/A'}</span>
          </div>
          {org.joinLink && (
            <div className="grid grid-cols-3 items-center gap-4">
                <span className="text-sm font-medium text-muted-foreground">Invite Link</span>
                <a href={org.joinLink} target="_blank" rel="noopener noreferrer" className="col-span-2 text-xs text-blue-500 hover:underline truncate">{org.joinLink}</a>
            </div>
          )}
          {org.allowedDomains?.length > 0 && (
            <div className="grid grid-cols-3 items-start gap-4">
                <span className="text-sm font-medium text-muted-foreground pt-1">Allowed Domains</span>
                <div className="col-span-2 flex flex-wrap gap-1">
                    {org.allowedDomains.map((domain: string) => (
                        <Badge key={domain} variant="secondary">{domain}</Badge>
                    ))}
                </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrgDetailModal;