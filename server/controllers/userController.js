import User from "../models/User.js";
import jwt from 'jsonwebtoken'
import bcrypt from "bcryptjs";
import Chat from "../models/Chat.js";

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    })
}

const sanitizeUser = (user) => {
    const obj = user.toObject ? user.toObject() : { ...user }
    delete obj.password
    return obj
}

// API to register user
export const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        if (!name?.trim() || !email?.trim() || !password) {
            return res.json({ success: false, message: "Name, email and password are required" })
        }

        if (password.length < 6) {
            return res.json({ success: false, message: "Password must be at least 6 characters" })
        }

        const userExists = await User.findOne({ email: email.toLowerCase().trim() })

        if (userExists) {
            return res.json({ success: false, message: "User already exists" })
        }

        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password,
        })

        const token = generateToken(user._id)
        res.json({ success: true, token, user: sanitizeUser(user) })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// API to login user
export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email?.trim() || !password) {
            return res.json({ success: false, message: "Email and password are required" })
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() })
        if (user) {
            const isMatch = await bcrypt.compare(password, user.password)

            if (isMatch) {
                const token = generateToken(user._id);
                return res.json({ success: true, token, user: sanitizeUser(user) })
            }
        }
        return res.json({ success: false, message: "Invalid email or password" })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// API to get user data
export const getUser = async (req, res) => {
    try {
        // req.user already excludes password via protect middleware
        return res.json({ success: true, user: req.user })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

// API to get published images
export const getPublishedImages = async (req, res) => {
    try {
        const publishedImageMessages = await Chat.aggregate([
            { $unwind: "$messages" },
            {
                $match: {
                    "messages.isImage": true,
                    "messages.isPublished": true
                }
            },
            {
                $project: {
                    _id: 0,
                    imageUrl: "$messages.content",
                    userName: "$userName",
                    timestamp: "$messages.timestamp"
                }
            },
            { $sort: { timestamp: -1 } }
        ])

        res.json({ success: true, images: publishedImageMessages })
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}
