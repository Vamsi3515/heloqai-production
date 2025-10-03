"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";

// UI components
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
// Removed all form components from shadcn/ui
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Input } from "./ui/input";

interface AddOrganisationModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onOrganisationAdded: () => void;
}

// Slugify utility
function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const AddOrganisationModal = ({
  isOpen,
  setIsOpen,
  onOrganisationAdded,
}: AddOrganisationModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  // Local state (instead of react-hook-form + zod)
  const [formData, setFormData] = useState({
    orgName: "",
    orgType: "",
    website: "",
    orgAdminEmail: "",
    planSelection: "growth_team",
    planName: "Custom Enterprise Plan",
    price: 1000,
    maxInterviews: 500,
    maxDuration: 30,
    maxPersonalisedInterviews: 100,
    feedbackType: "detailed",
    includeResumeScorer: true,
    includePractice: true,
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let activePlanPayload = {};

      if (formData.planSelection === "custom") {
        activePlanPayload = {
          planId: `custom_${slugify(formData.planName || "")}_${Date.now()}`,
          planName: formData.planName,
          price: formData.price,
          features: {
            maxInterviews: formData.maxInterviews,
            maxDuration: formData.maxDuration,
            maxPersonalisedInterviews: formData.maxPersonalisedInterviews,
            feedbackType: formData.feedbackType,
            includeResumeScorer: formData.includeResumeScorer,
            includePractice: formData.includePractice,
          },
        };
      }

      // Map frontend planSelection to backend planType
      const planTypeMap: Record<string, string> = {
        startup_edge: "startup",
        growth_team: "growth",
        elite_hiring_suite: "elite",
        custom: "custom",
      };
      const mappedPlanType = planTypeMap[formData.planSelection] || formData.planSelection;

      const payload: any = {
        orgName: formData.orgName,
        adminEmail: formData.orgAdminEmail,
        planType: mappedPlanType,
      };
      if (mappedPlanType === "custom") {
        payload.customAmount = formData.price;
      }

      const res = await fetch("/api/organisations/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create organisation");

      onOrganisationAdded();
      setIsOpen(false);
      setFormData({
        orgName: "",
        orgType: "",
        website: "",
        orgAdminEmail: "",
        planSelection: "growth_team",
        planName: "Custom Enterprise Plan",
        price: 1000,
        maxInterviews: 500,
        maxDuration: 30,
        maxPersonalisedInterviews: 100,
        feedbackType: "detailed",
        includeResumeScorer: true,
        includePractice: true,
      });
      setStep(1);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = (currentStep: number) => {
    setStep(currentStep + 1);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Onboard New Organisation</DialogTitle>
          <DialogDescription>
            Step {step} of 3:{" "}
            {step === 1
              ? "Organisation Details"
              : step === 2
              ? "Assign Administrator"
              : "Billing & Subscription"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Organisation Name</label>
                <Input
                  placeholder="e.g., Acme Corporation"
                  value={formData.orgName}
                  onChange={(e) => handleChange("orgName", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Organisation Type</label>
                <Input
                  placeholder="e.g., Company, College..."
                  value={formData.orgType}
                  onChange={(e) => handleChange("orgType", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Website URL</label>
                <Input
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Organisation Admin Email</label>
                <Input
                  type="email"
                  placeholder="admin@example.com"
                  value={formData.orgAdminEmail}
                  onChange={(e) => handleChange("orgAdminEmail", e.target.value)}
                />
                <p className="text-xs text-slate-500">An invitation link will be sent to this email address.</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Subscription Plan</label>
                <Select
                  value={formData.planSelection}
                  onValueChange={(val: string) => handleChange("planSelection", val)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="startup_edge">StartUp Edge</SelectItem>
                    <SelectItem value="growth_team">Growth Team</SelectItem>
                    <SelectItem value="elite_hiring_suite">Elite Hiring Suite</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.planSelection === "custom" && (
                <div className="p-4 border rounded-md space-y-4 animate-in fade-in-50">
                  <h3 className="font-semibold text-md">Custom Plan Configuration</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Plan Name</label>
                      <Input
                        placeholder="Plan Name"
                        value={formData.planName}
                        onChange={(e) => handleChange("planName", e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Price ($/month)</label>
                      <Input
                        type="number"
                        placeholder="Price"
                        value={formData.price}
                        onChange={(e) => handleChange("price", Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Max Interviews</label>
                      <Input
                        type="number"
                        placeholder="Max Interviews"
                        value={formData.maxInterviews}
                        onChange={(e) => handleChange("maxInterviews", Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Max Duration (mins)</label>
                      <Input
                        type="number"
                        placeholder="Max Duration"
                        value={formData.maxDuration}
                        onChange={(e) => handleChange("maxDuration", Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Personalised Interviews</label>
                      <Input
                        type="number"
                        placeholder="Personalised Interviews"
                        value={formData.maxPersonalisedInterviews}
                        onChange={(e) => handleChange("maxPersonalisedInterviews", Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <label className="block text-sm font-medium">Include Resume Scorer?</label>
                      <Switch
                        checked={formData.includeResumeScorer}
                        onCheckedChange={(val: boolean) => handleChange("includeResumeScorer", val)}
                      />
                    </div>
                    <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <label className="block text-sm font-medium">Include Practice Mode?</label>
                      <Switch
                        checked={formData.includePractice}
                        onCheckedChange={(val: boolean) => handleChange("includePractice", val)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="pt-4 sm:justify-between">
            <div>
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={isLoading}
                >
                  Back
                </Button>
              )}
            </div>
            <div>
              {step < 3 && (
                <Button type="button" onClick={() => handleNext(step)}>
                  Next
                </Button>
              )}
              {step === 3 && (
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    "Create & Send Invite"
                  )}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};