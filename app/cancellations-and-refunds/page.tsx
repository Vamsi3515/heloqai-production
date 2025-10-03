"use client";

import { PolicyLayout } from '@/components/layouts/PolicyLayout';
import { XCircle, ShieldCheck, Mail, CircleDollarSign, Clock } from 'lucide-react';
import React from 'react';

// Helper component for styled list items
const PolicyPoint = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex items-start gap-3">
    <div className="flex-shrink-0 mt-1 text-purple-600 dark:text-purple-400">{icon}</div>
    <p>{text}</p>
  </div>
);

// Helper component for section titles
const PolicySection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mt-8">
        <h5 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h5>
        <div className="mt-4 space-y-4">
            {children}
        </div>
    </div>
);

export default function CancellationsAndRefundsPage() {
  return (
    <PolicyLayout title="Cancellations & Refunds">
      <p>At HeloqAI, we want our policies to be clear and fair. Due to the digital nature of our AI mock interview services, please review our policies on cancellations and refunds below.</p>
      
      {/* Cancellation Policy Section */}
      <PolicySection title="Cancellation Policy">
        <PolicyPoint icon={<XCircle size={20} />} text="All purchases are final. Once a payment is made and access to our services is granted, cancellations are not permitted." />
        <PolicyPoint icon={<ShieldCheck size={20} />} text="Any exceptions to this policy will be considered solely at our discretion, typically in cases of documented technical failures or service-level issues from our end." />
        <PolicyPoint icon={<Mail size={20} />} text="For any questions or concerns, we strongly encourage you to contact our support team before making a purchase." />
      </PolicySection>

      {/* Refund Policy Section */}
      <PolicySection title="Refund Policy">
        <PolicyPoint icon={<CircleDollarSign size={20} />} text="All payments are considered final and are non-refundable under normal circumstances." />
        <PolicyPoint icon={<ShieldCheck size={20} />} text="Refunds will only be issued in the event of a critical technical failure on our platform that prevents you from using the service as intended." />
        <PolicyPoint icon={<Mail size={20} />} text="All refund requests must be submitted to our support team and will be carefully validated against our system logs." />
        <PolicyPoint icon={<Clock size={20} />} text="If approved, refunds will be processed to the original payment method within 7-10 business days." />
      </PolicySection>

      {/* Unified Contact Section */}
      <div className="mt-8 p-4 bg-slate-100 dark:bg-gray-800/50 rounded-lg">
        <p className="text-center text-sm">
          For any questions or service issues, please contact us at 
          <a href="mailto:support@heloqai.app" className="font-semibold text-purple-600 dark:text-purple-400 hover:underline ml-2">
            support@heloqai.app
          </a>.
        </p>
      </div>
    </PolicyLayout>
  );
}