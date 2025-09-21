import { NextRequest, NextResponse } from 'next/server';
import { PinCodeService } from '@/lib/services/pincode-service';
import { withRateLimit } from '@/lib/rate-limit';

async function lookupPinCodeHandler(request: NextRequest, { params }: { params: { code: string } }) {
    try {
        const pinCode = params.code;

        // Validate PIN code format
        if (!PinCodeService.isValidFormat(pinCode)) {
            return NextResponse.json(
                { error: 'Invalid PIN code format. Must be 6 digits.' },
                { status: 400 }
            );
        }

        // Lookup PIN code information
        const pinCodeInfo = await PinCodeService.lookup(pinCode);

        if (!pinCodeInfo) {
            return NextResponse.json(
                { error: 'PIN code not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ pinCodeInfo });
    } catch (error) {
        console.error('Error looking up PIN code:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// Apply rate limiting
export const GET = withRateLimit(async (request: NextRequest) => {
    const url = new URL(request.url);
    const code = url.pathname.split('/').pop();
    if (!code) {
        return NextResponse.json({ error: 'PIN code is required' }, { status: 400 });
    }
    return lookupPinCodeHandler(request, { params: { code } });
}, "api");