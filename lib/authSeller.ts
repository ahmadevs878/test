import { clerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

interface UserMetadata {
    role?: string;
}

const authSeller = async (userId: string): Promise<boolean | NextResponse> => {
    try {
        const client = await clerkClient();
        const user = await client.users.getUser(userId);

        // Type assertion for publicMetadata with our interface
        const metadata = user.publicMetadata as UserMetadata;

        if (metadata.role === 'seller') {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        return NextResponse.json({ success: false, message: errorMessage });
    }
}

export default authSeller;