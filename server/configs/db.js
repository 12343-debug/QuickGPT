import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri || uri.includes('-----')) {
            throw new Error('MONGODB_URI is missing or still a placeholder. Set a real MongoDB connection string in server/.env');
        }

        // Avoid breaking Atlas URIs that already include a DB name or query string
        let connectionUri = uri;
        try {
            const parsed = new URL(uri);
            const path = parsed.pathname.replace(/^\//, '');
            if (!path) {
                parsed.pathname = '/quickgpt';
                connectionUri = parsed.toString();
            }
        } catch {
            // Fallback for non-standard URI formats
            if (!uri.includes('/quickgpt')) {
                connectionUri = uri.endsWith('/') ? `${uri}quickgpt` : `${uri}/quickgpt`;
            }
        }

        mongoose.connection.on('connected', () => console.log('Database connected'));
        await mongoose.connect(connectionUri);
    } catch (error) {
        console.error('Database connection failed:', error.message);
        // Don't crash the whole process on serverless platforms (Vercel)
        if (!process.env.VERCEL) {
            process.exit(1);
        }
        throw error
    }
};

export default connectDB;
