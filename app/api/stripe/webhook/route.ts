import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { logPlanEvent } from '@/lib/planEvents';
import type { AccountPlan } from '@/lib/plans';
import {
  getPendingReferralForAccount,
  markReferralConverted,
  markReferralRewarded,
  REFERRAL_REWARD_CAP,
} from '@/lib/referrals';
import { getPlanForStripePriceId, getStripe, getStripeWebhookSecret } from '@/lib/stripe';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const runtime = 'nodejs';

// ── Credit amounts (pence) for referrer reward ────────────────────────────────
const PLAN_MONTHLY_PENCE: Record<string, number> = {
  pro:    900,   // £9.00
  studio: 1900,  // £19.00
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Webhook handling failed.';
}

function isMissingWebhookLedger(error: unknown) {
  if (!error || typeof error !== 'object') return false;

  const code = 'code' in error && typeof error.code === 'string' ? error.code : '';
  const message = 'message' in error && typeof error.message === 'string'
    ? error.message.toLowerCase()
    : '';

  return code === 'PGRST202'
    || code === '42883'
    || (message.includes('claim_stripe_webhook_event') && message.includes('schema cache'));
}

async function claimWebhookEvent(eventId: string, eventType: string) {
  const { data, error } = await supabaseServer.rpc('claim_stripe_webhook_event', {
    p_event_id: eventId,
    p_event_type: eventType,
  });

  if (error) {
    if (isMissingWebhookLedger(error)) {
      console.warn('[stripe] Webhook event ledger migration is not applied; relying on operation-level idempotency.');
      return { claimed: true, ledgerAvailable: false };
    }
    throw error;
  }

  return { claimed: data === true, ledgerAvailable: true };
}

async function completeWebhookEvent(eventId: string) {
  const { error } = await supabaseServer.rpc('complete_stripe_webhook_event', {
    p_event_id: eventId,
  });
  if (error) throw error;
}

async function failWebhookEvent(eventId: string, error: unknown) {
  const { error: ledgerError } = await supabaseServer.rpc('fail_stripe_webhook_event', {
    p_event_id: eventId,
    p_error: getErrorMessage(error),
  });

  if (ledgerError) {
    console.error('[stripe] Could not mark webhook event as failed:', safeErrorDetails(ledgerError));
  }
}

// ── Account plan helpers ──────────────────────────────────────────────────────

async function updateAccountPlanByWorkspaceId(params: {
  accountId: string;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  plan: AccountPlan;
}) {
  const { accountId, stripeCustomerId, stripeSubscriptionId, plan } = params;

  const updatePayload: {
    plan: AccountPlan;
    stripe_customer_id?: string | null;
    stripe_subscription_id?: string | null;
  } = { plan };

  if (stripeCustomerId !== undefined) updatePayload.stripe_customer_id = stripeCustomerId;
  if (stripeSubscriptionId !== undefined) updatePayload.stripe_subscription_id = stripeSubscriptionId;

  const { error } = await supabaseServer
    .from('accounts')
    .update(updatePayload)
    .eq('id', accountId);

  if (error) throw error;
}

async function updateAccountPlanForLinkedSubscription(params: {
  stripeCustomerId: string;
  subscriptionId: string;
  plan: AccountPlan;
  clearSubscription?: boolean;
}) {
  if (!params.stripeCustomerId || !params.subscriptionId) return;

  const { error } = await supabaseServer
    .from('accounts')
    .update({
      plan: params.plan,
      ...(params.clearSubscription ? { stripe_subscription_id: null } : {}),
    })
    .eq('stripe_customer_id', params.stripeCustomerId)
    .eq('stripe_subscription_id', params.subscriptionId);

  if (error) throw error;

  // A workspace still inside a promotional Pro period (B06) goes back to Pro
  // when its paid subscription ends, rather than dropping to Free early.
  // Look the workspaces up by customer, not by subscription: if a restore
  // fails, Stripe's retry of this event finds the subscription link already
  // cleared, and must still be able to restore. The database function only
  // acts on a Free workspace with no subscription and an unexpired grant, so
  // repeating it is safe.
  if (params.plan === 'free' && params.clearSubscription) {
    const { data: customerAccounts, error: lookupError } = await supabaseServer
      .from('accounts')
      .select('id')
      .eq('stripe_customer_id', params.stripeCustomerId)
      .is('stripe_subscription_id', null);
    if (lookupError) throw lookupError;
    for (const row of (customerAccounts ?? []) as Array<{ id: string }>) {
      const { error: restoreError } = await supabaseServer.rpc('restore_promotional_plan', { p_account_id: row.id });
      if (restoreError) throw restoreError;
    }
  }
}

// ── Event handlers ────────────────────────────────────────────────────────────

async function handleCheckoutSessionCompleted(event: { data: { object: unknown } }) {
  const session = event.data.object as {
    mode?: string | null;
    client_reference_id?: string | null;
    metadata?: Record<string, string> | null;
    customer?: string | { id?: string | null } | null;
    subscription?: string | { id?: string | null } | null;
  };

  if (session.mode !== 'subscription') return;

  const accountId =
    session.client_reference_id || session.metadata?.account_id || null;

  const stripeCustomerId =
    typeof session.customer === 'string'
      ? session.customer
      : session.customer?.id ?? null;

  const stripeSubscriptionId =
    typeof session.subscription === 'string'
      ? session.subscription
      : session.subscription?.id ?? null;

  if (!accountId) throw new Error('checkout.session.completed missing account reference.');

  const stripe = getStripe();
  const subscription = stripeSubscriptionId
    ? await stripe.subscriptions.retrieve(stripeSubscriptionId)
    : null;

  const priceId = subscription?.items?.data?.[0]?.price?.id ?? null;
  const subscriptionStatus = subscription?.status ?? 'active';
  const isActive = subscriptionStatus === 'active' || subscriptionStatus === 'trialing';
  const plan = isActive ? getPlanForStripePriceId(priceId) : 'free';

  await updateAccountPlanByWorkspaceId({
    accountId,
    stripeCustomerId,
    stripeSubscriptionId,
    plan,
  });

  const ownerUserId = session.metadata?.owner_user_id;
  await logPlanEvent({
    event: 'checkout_completed',
    context: 'checkout',
    workspaceId: accountId,
    userId: ownerUserId && /^[0-9a-f-]{36}$/i.test(ownerUserId) ? ownerUserId : null,
    viewerRole: 'owner',
    plan,
  });
}

async function handleSubscriptionUpdated(event: { data: { object: unknown } }) {
  const subscription = event.data.object as {
    id: string;
    status: string;
    customer: string | { id: string };
    items?: { data?: Array<{ price?: { id?: string } }> };
  };

  const stripeCustomerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer.id;

  const priceId = subscription.items?.data?.[0]?.price?.id ?? null;
  const isActive = subscription.status === 'active' || subscription.status === 'trialing';
  const plan = isActive ? getPlanForStripePriceId(priceId) : 'free';

  await updateAccountPlanForLinkedSubscription({
    stripeCustomerId,
    subscriptionId: subscription.id,
    plan,
  });
}

async function handleSubscriptionDeleted(event: { data: { object: unknown } }) {
  const subscription = event.data.object as {
    id: string;
    customer: string | { id: string };
  };

  const stripeCustomerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer.id;

  await updateAccountPlanForLinkedSubscription({
    stripeCustomerId,
    subscriptionId: subscription.id,
    plan: 'free',
    clearSubscription: true,
  });
}

async function handleInvoicePaid(event: { data: { object: unknown } }) {
  const invoice = event.data.object as {
    id: string;
    customer: string;
    subscription?: string | null;
    billing_reason?: string | null;
    amount_paid?: number;
    currency?: string;
  };

  // Only process the first subscription invoice — renewals don't trigger rewards
  if (invoice.billing_reason !== 'subscription_create') return;

  const stripeCustomerId = invoice.customer;
  if (!stripeCustomerId) return;

  // Find the account for this Stripe customer
  const { data: account, error: accountError } = await supabaseServer
    .from('accounts')
    .select('id, plan, stripe_customer_id')
    .eq('stripe_customer_id', stripeCustomerId)
    .maybeSingle();

  if (accountError) throw accountError;

  if (!account?.id) return;

  // Find a rewardable referral for this account
  const referral = await getPendingReferralForAccount(account.id as string);
  if (!referral) return;

  // Mark as converted first (idempotent — safe to call even if already converted)
  await markReferralConverted(referral.id, {
    stripe_invoice_id:  invoice.id,
    stripe_customer_id: stripeCustomerId,
  });

  // Cap check — has the referrer already received the maximum rewards?
  const { count: rewardCount, error: rewardCountError } = await supabaseServer
    .from('referrals')
    .select('id', { count: 'exact', head: true })
    .eq('referred_by_user_id', referral.referred_by_user_id)
    .eq('status', 'rewarded');

  if (rewardCountError) throw rewardCountError;

  if ((rewardCount ?? 0) >= REFERRAL_REWARD_CAP) {
    const { error: ineligibleError } = await supabaseServer
      .from('referrals')
      .update({ status: 'ineligible', ineligible_reason: 'cap_reached' })
      .eq('id', referral.id);
    if (ineligibleError) throw ineligibleError;
    return;
  }

  // Find the referrer's billing account
  const { data: referrerAccount, error: referrerAccountError } = await supabaseServer
    .from('accounts')
    .select('id, plan, stripe_customer_id')
    .eq('id', referral.referred_by_account_id ?? '')
    .maybeSingle();

  if (referrerAccountError) throw referrerAccountError;

  if (!referrerAccount) {
    throw new Error(`Referrer account not found for referral ${referral.id}.`);
  }

  const stripe = getStripe();

  // If the referrer has no Stripe customer ID (free tier, never paid),
  // create one now so the credit sits on their balance ready for when they upgrade.
  let referrerStripeCustomerId = referrerAccount.stripe_customer_id as string | null;

  if (!referrerStripeCustomerId) {
    const { data: referrerProfile, error: referrerProfileError } = await supabaseServer
      .from('profiles')
      .select('email, display_name')
      .eq('id', referral.referred_by_user_id)
      .maybeSingle();

    if (referrerProfileError) throw referrerProfileError;

    try {
      const newCustomer = await stripe.customers.create({
        email:    referrerProfile?.email    ?? undefined,
        name:     referrerProfile?.display_name ?? undefined,
        metadata: {
          account_id: referrerAccount.id as string,
          source:     'referral_reward',
        },
      }, {
        idempotencyKey: `referral-customer:${referral.id}`,
      });

      referrerStripeCustomerId = newCustomer.id;

      const { error: accountUpdateError } = await supabaseServer
        .from('accounts')
        .update({ stripe_customer_id: referrerStripeCustomerId })
        .eq('id', referrerAccount.id);

      if (accountUpdateError) throw accountUpdateError;
    } catch (createErr) {
      console.error('[referrals] Could not create Stripe customer for free-tier referrer:', safeErrorDetails(createErr));
      throw createErr;
    }
  }

  // Calculate credit: 50% of one month of the referrer's current plan
  const referrerPlan = (referrerAccount.plan as string) ?? 'pro';
  const monthlyPence = PLAN_MONTHLY_PENCE[referrerPlan] ?? PLAN_MONTHLY_PENCE.pro;
  const creditAmountPence = Math.round(monthlyPence * 0.5);

  // Apply the Stripe customer balance credit
  let balanceTransactionId: string;
  try {
    const balanceTransaction = await stripe.customers.createBalanceTransaction(
      referrerStripeCustomerId,
      {
        amount:      -creditAmountPence, // Negative = credit on account
        currency:    'gbp',
        description: `Referral reward — 50% off 1 month (${referrerPlan})`,
        metadata: {
          referral_id:       referral.id,
          referred_account:  account.id as string,
          stripe_invoice_id: invoice.id,
        },
      },
      {
        idempotencyKey: `referral-credit:${referral.id}:${invoice.id}`,
      }
    );
    balanceTransactionId = balanceTransaction.id;
  } catch (stripeError) {
    // Credit failed — leave as converted and fail the webhook so Stripe retries.
    console.error('[referrals] Stripe credit failed — leaving as converted:', safeErrorDetails(stripeError));
    throw stripeError;
  }

  await markReferralRewarded(referral.id, creditAmountPence, {
    stripe_invoice_id:             invoice.id,
    referrer_stripe_customer:      referrerStripeCustomerId,
    referrer_plan:                 referrerPlan,
    stripe_balance_transaction_id: balanceTransactionId,
  });

}

// ── Main handler ──────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const signature = request.headers.get('stripe-signature');
    if (!signature) {
      return NextResponse.json({ error: 'Missing Stripe signature.' }, { status: 400 });
    }

    const body   = await request.text();
    const stripe = getStripe();

    let event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, getStripeWebhookSecret());
    } catch (error) {
      console.error('Stripe webhook signature verification failed:', safeErrorDetails(error));
      return NextResponse.json({ error: 'Invalid Stripe signature.' }, { status: 400 });
    }

    const claim = await claimWebhookEvent(event.id, event.type);
    if (!claim.claimed) {
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }

    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await handleCheckoutSessionCompleted(event);
          break;
        case 'invoice.paid':
          await handleInvoicePaid(event);
          break;
        case 'customer.subscription.updated':
          await handleSubscriptionUpdated(event);
          break;
        case 'customer.subscription.deleted':
          await handleSubscriptionDeleted(event);
          break;
        default:
          break;
      }

      if (claim.ledgerAvailable) {
        await completeWebhookEvent(event.id);
      }
    } catch (error) {
      if (claim.ledgerAvailable) {
        await failWebhookEvent(event.id, error);
      }
      throw error;
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Stripe webhook error:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Webhook handling failed.' }, { status: 500 });
  }
}
