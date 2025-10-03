// import { NextRequest, NextResponse } from 'next/server';
// import Razorpay from 'razorpay';

// export async function POST(req: NextRequest) {
//   try {
//     const razorpay = new Razorpay({
//       key_id: process.env.RAZORPAY_KEY_ID!,
//       key_secret: process.env.RAZORPAY_KEY_SECRET!,
//     });

//     const subscription = await razorpay.subscriptions.create({
//       plan_id: process.env.RAZORPAY_PRO_PLAN_ID!,
//       total_count: 12,
//       customer_notify: 1,
//     });

//     return NextResponse.json({ subscriptionId: subscription.id });
//   } catch (error: any) {
//     console.error('Error creating subscription:', error);
//     return NextResponse.json(
//       { error: 'Subscription creation failed', details: error.message },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { auth } from '@clerk/nextjs/server';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { planId } = await request.json();
    if (!planId) {
      return NextResponse.json({ error: "Plan ID is required." }, { status: 400 });
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 12,
      notes: {
        clerkId: userId,
      }
    });

    return NextResponse.json({ subscriptionId: subscription.id });

  } catch (error) {
    console.error("Razorpay subscription creation failed:", error);
    return NextResponse.json({ error: "Failed to create subscription." }, { status: 500 });
  }
}