import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
})

export const PLANS = {
  free: {
    name: 'Free',
    limit: 5,
    price: 0,
    priceId: null,
    customizable: false,
  },
  pro: {
    name: 'Pro',
    limit: 25,
    price: 5,
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    customizable: false,
  },
  unlimited: {
    name: 'Unlimited',
    limit: Infinity,
    price: 200,
    priceId: process.env.STRIPE_UNLIMITED_PRICE_ID!,
    customizable: true,
  },
} as const

export type Tier = keyof typeof PLANS
