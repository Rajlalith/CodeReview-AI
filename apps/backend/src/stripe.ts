import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-08-16',
});

const prisma = new PrismaClient();

export async function createStripeCustomer(userId: string, email: string) {
  try {
    const customer = await stripe.customers.create({
      email,
      metadata: { userId },
    });

    await prisma.subscription.update({
      where: { userId },
      data: { stripeCustomerId: customer.id },
    });

    return customer;
  } catch (error) {
    console.error('Failed to create Stripe customer:', error);
    throw error;
  }
}

export async function createSubscription(
  userId: string,
  tier: 'PRO' | 'TEAM' | 'ENTERPRISE'
) {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription?.stripeCustomerId) {
      throw new Error('No Stripe customer found');
    }

    const priceMap: Record<string, string> = {
      PRO: process.env.STRIPE_PRICE_PRO || '',
      TEAM: process.env.STRIPE_PRICE_TEAM || '',
      ENTERPRISE: process.env.STRIPE_PRICE_ENTERPRISE || '',
    };

    const stripeSubscription = await stripe.subscriptions.create({
      customer: subscription.stripeCustomerId,
      items: [{ price: priceMap[tier] }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    await prisma.subscription.update({
      where: { userId },
      data: {
        tier: tier as any,
        stripeSubscriptionId: stripeSubscription.id,
      },
    });

    return stripeSubscription;
  } catch (error) {
    console.error('Failed to create subscription:', error);
    throw error;
  }
}

export async function cancelSubscription(userId: string) {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription?.stripeSubscriptionId) {
      throw new Error('No Stripe subscription found');
    }

    await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);

    await prisma.subscription.update({
      where: { userId },
      data: { status: 'CANCELLED' as any },
    });
  } catch (error) {
    console.error('Failed to cancel subscription:', error);
    throw error;
  }
}

export async function handleStripeWebhook(event: any) {
  switch (event.type) {
    case 'customer.subscription.updated':
      console.log('Subscription updated:', event.data.object);
      break;
    case 'customer.subscription.deleted':
      console.log('Subscription deleted:', event.data.object);
      break;
    case 'invoice.payment_succeeded':
      console.log('Payment succeeded:', event.data.object);
      break;
    default:
      console.log('Unhandled event type:', event.type);
  }
}
