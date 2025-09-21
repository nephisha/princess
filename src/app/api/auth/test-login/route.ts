import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail, verifyPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        console.log('Testing login for:', email);

        // Find user
        const user = await findUserByEmail(email);
        console.log('User found:', user ? { id: user.id, email: user.email, role: user.role } : 'No user found');

        if (!user) {
            return NextResponse.json({
                success: false,
                error: 'User not found',
                debug: 'No user found with this email'
            }, { status: 401 });
        }

        // Verify password
        const isValidPassword = await verifyPassword(password, user.passwordHash);
        console.log('Password valid:', isValidPassword);

        if (!isValidPassword) {
            return NextResponse.json({
                success: false,
                error: 'Invalid password',
                debug: 'Password verification failed'
            }, { status: 401 });
        }

        return NextResponse.json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                emailVerified: user.emailVerified
            }
        });
    } catch (error) {
        console.error('Test login error:', error);
        return NextResponse.json({
            success: false,
            error: 'Server error',
            debug: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}