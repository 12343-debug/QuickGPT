import crypto from 'crypto'
import Razorpay from 'razorpay'
import Transaction from "../models/Transaction.js"
import User from "../models/User.js"

const plans = [
    {
        _id: "basic",
        name: "Basic",
        price: 99,
        credits: 100,
        features: ['100 text chats', '50 image generations', 'UPI / Card / NetBanking']
    },
    {
        _id: "pro",
        name: "Pro",
        price: 249,
        credits: 500,
        features: ['500 text chats', '200 image generations', 'Priority support', 'Best for students']
    },
    {
        _id: "premium",
        name: "Premium",
        price: 499,
        credits: 1000,
        features: ['1000 text chats', '500 image generations', 'Priority support', 'Best value']
    }
]

const getRazorpay = () => {
    const key_id = (process.env.RAZORPAY_KEY_ID || '').trim()
    const key_secret = (process.env.RAZORPAY_KEY_SECRET || '').trim()
    if (!key_id || !key_secret) {
        throw new Error('Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env')
    }
    return {
        key_id,
        client: new Razorpay({ key_id, key_secret }),
        key_secret,
    }
}

export const getPlans = async (req, res) => {
    try {
        res.json({
            success: true,
            currency: 'inr',
            currencySymbol: '₹',
            plans,
            razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim() || null,
        })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Create Razorpay order — money goes to YOUR Razorpay/Indian bank account
export const purchasePlan = async (req, res) => {
    try {
        const { planId } = req.body
        const plan = plans.find((p) => p._id === planId)
        if (!plan) {
            return res.json({ success: false, message: 'Invalid plan' })
        }

        const { key_id, client } = getRazorpay()

        const transaction = await Transaction.create({
            userId: req.user._id,
            planId: plan._id,
            amount: plan.price,
            credits: plan.credits,
            isPaid: false,
        })

        const order = await client.orders.create({
            amount: plan.price * 100, // paise
            currency: 'INR',
            receipt: transaction._id.toString(),
            notes: {
                appId: 'quickgpt',
                transactionId: transaction._id.toString(),
                userId: req.user._id.toString(),
                credits: String(plan.credits),
                planId: plan._id,
            },
        })

        transaction.razorpayOrderId = order.id
        await transaction.save()

        res.json({
            success: true,
            key: key_id,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            transactionId: transaction._id,
            planName: plan.name,
            credits: plan.credits,
            prefill: {
                name: req.user.name,
                email: req.user.email,
            },
        })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Verify Razorpay payment signature and credit the user
export const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            transactionId,
        } = req.body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.json({ success: false, message: 'Missing payment details' })
        }

        const { key_secret } = getRazorpay()
        const body = `${razorpay_order_id}|${razorpay_payment_id}`
        const expected = crypto
            .createHmac('sha256', key_secret)
            .update(body)
            .digest('hex')

        if (expected !== razorpay_signature) {
            return res.json({ success: false, message: 'Payment verification failed' })
        }

        const transaction = await Transaction.findOne({
            _id: transactionId || undefined,
            razorpayOrderId: razorpay_order_id,
            userId: req.user._id,
        })

        if (!transaction) {
            return res.json({ success: false, message: 'Transaction not found' })
        }

        if (!transaction.isPaid) {
            await User.updateOne(
                { _id: transaction.userId },
                { $inc: { credits: transaction.credits } }
            )
            transaction.isPaid = true
            transaction.razorpayPaymentId = razorpay_payment_id
            await transaction.save()
        }

        const user = await User.findById(req.user._id).select('-password')

        res.json({
            success: true,
            message: `${transaction.credits} credits added successfully`,
            credits: user.credits,
            user,
        })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}
