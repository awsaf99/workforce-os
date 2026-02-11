import { Router, Request, Response } from "express";
import { StripeService } from "../services/stripe.service";
import { protect } from "../middleware/auth.middleware";
import express from "express";

const router = Router();

// Checkout Session
router.post("/create-checkout-session", protect, async (req: any, res: Response) => {
  try {
    const { priceId } = req.body;
    const successUrl = `${process.env.CLIENT_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${process.env.CLIENT_URL}/pricing`;

    const session = await StripeService.createCheckoutSession(
      req.user.companyId,
      priceId,
      successUrl,
      cancelUrl
    );

    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// Billing Portal
router.post("/create-portal-session", protect, async (req: any, res: Response) => {
  try {
    const returnUrl = `${process.env.CLIENT_URL}/organization`;
    const session = await StripeService.createPortalSession(req.user.companyId, returnUrl);
    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// Webhook (needs raw body)
router.post("/webhook", express.raw({ type: "application/json" }), async (req: Request, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;

  try {
    await StripeService.handleWebhook(sig, req.body);
    res.json({ received: true });
  } catch (err: any) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

export default router;
