import Stripe from "stripe";
import { CompanyModel } from "../models/company.model";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  apiVersion: "2023-10-16" as any,
});

export class StripeService {
  static async createCustomer(companyName: string, companyEmail: string, companyId: string) {
    const customer = await stripe.customers.create({
      name: companyName,
      email: companyEmail,
      metadata: {
        companyId,
      },
    });

    await CompanyModel.findByIdAndUpdate(companyId, {
      stripeCustomerId: customer.id,
    });

    return customer;
  }

  static async createCheckoutSession(companyId: string, priceId: string, successUrl: string, cancelUrl: string) {
    const company = await CompanyModel.findById(companyId);
    if (!company || !company.stripeCustomerId) {
      throw new Error("Company or Stripe Customer not found");
    }

    const session = await stripe.checkout.sessions.create({
      customer: company.stripeCustomerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        companyId,
      },
    });

    return session;
  }

  static async createPortalSession(companyId: string, returnUrl: string) {
    const company = await CompanyModel.findById(companyId);
    if (!company || !company.stripeCustomerId) {
      throw new Error("Company or Stripe Customer not found");
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: company.stripeCustomerId,
      return_url: returnUrl,
    });

    return session;
  }

  static async handleWebhook(signature: string, payload: Buffer) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "whsec_placeholder";
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (err: any) {
      throw new Error(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session;
        await this.handleSubscriptionCreated(session);
        break;
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        const subscription = event.data.object as Stripe.Subscription;
        await this.handleSubscriptionUpdated(subscription);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }
  }

  private static async handleSubscriptionCreated(session: Stripe.Checkout.Session) {
    const companyId = session.metadata?.companyId;
    if (!companyId) return;

    const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
    
    await CompanyModel.findByIdAndUpdate(companyId, {
      subscriptionId: subscription.id,
      subscriptionStatus: subscription.status,
      planId: subscription.items.data[0].price.id, // Or map to pro/enterprise
    });
  }

  private static async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    const company = await CompanyModel.findOne({ stripeCustomerId: subscription.customer as string });
    if (!company) return;

    await CompanyModel.findByIdAndUpdate(company._id, {
      subscriptionId: subscription.id,
      subscriptionStatus: subscription.status,
    });
  }
}
