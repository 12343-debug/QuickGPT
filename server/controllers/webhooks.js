import Stripe from "stripe";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

const creditFromSession = async (session) => {
    const { transactionId, appId } = session.metadata || {};

    if (appId !== "quickgpt" || !transactionId) {
        return { ignored: true, message: "Ignored event: Invalid app or missing transactionId" };
    }

    const transaction = await Transaction.findOne({ _id: transactionId, isPaid: false });
    if (!transaction) {
        return { ignored: true, message: "Transaction already processed or not found" };
    }

    await User.updateOne(
        { _id: transaction.userId },
        { $inc: { credits: transaction.credits } }
    );

    transaction.isPaid = true;
    await transaction.save();

    return { credited: true };
};

export const stripeWebhooks = async (request, response) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const sig = request.headers["stripe-signature"];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            request.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        return response.status(400).send(`Webhook Error: ${error.message}`);
    }

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object;
                if (session.payment_status === "paid") {
                    await creditFromSession(session);
                }
                break;
            }
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;
                const sessionList = await stripe.checkout.sessions.list({
                    payment_intent: paymentIntent.id,
                });

                const session = sessionList.data?.[0];
                if (!session) {
                    console.log("No checkout session found for payment intent:", paymentIntent.id);
                    break;
                }

                await creditFromSession(session);
                break;
            }
            default:
                console.log("Unhandled event type:", event.type);
                break;
        }
        response.json({ received: true });
    } catch (error) {
        console.error("Webhook processing error:", error);
        response.status(500).send("Internal Server Error");
    }
};
