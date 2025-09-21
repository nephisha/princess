// PIN code lookup service for Indian addresses
export interface PinCodeInfo {
    pinCode: string
    city: string
    state: string
    district: string
    region: string
    country: string
}

export class PinCodeService {
    /**
     * Lookup PIN code information
     * In a real implementation, this would call an external API like India Post API
     * For now, we'll use a basic validation and return mock data
     */
    static async lookup(pinCode: string): Promise<PinCodeInfo | null> {
        // Basic validation
        if (!/^\d{6}$/.test(pinCode)) {
            return null
        }

        // Mock data for common PIN codes (in production, use real API)
        const mockData: Record<string, PinCodeInfo> = {
            '110001': {
                pinCode: '110001',
                city: 'New Delhi',
                state: 'Delhi',
                district: 'Central Delhi',
                region: 'North',
                country: 'India'
            },
            '400001': {
                pinCode: '400001',
                city: 'Mumbai',
                state: 'Maharashtra',
                district: 'Mumbai City',
                region: 'West',
                country: 'India'
            },
            '560001': {
                pinCode: '560001',
                city: 'Bangalore',
                state: 'Karnataka',
                district: 'Bangalore Urban',
                region: 'South',
                country: 'India'
            },
            '600001': {
                pinCode: '600001',
                city: 'Chennai',
                state: 'Tamil Nadu',
                district: 'Chennai',
                region: 'South',
                country: 'India'
            },
            '700001': {
                pinCode: '700001',
                city: 'Kolkata',
                state: 'West Bengal',
                district: 'Kolkata',
                region: 'East',
                country: 'India'
            },
            '500001': {
                pinCode: '500001',
                city: 'Hyderabad',
                state: 'Telangana',
                district: 'Hyderabad',
                region: 'South',
                country: 'India'
            },
            '411001': {
                pinCode: '411001',
                city: 'Pune',
                state: 'Maharashtra',
                district: 'Pune',
                region: 'West',
                country: 'India'
            },
            '380001': {
                pinCode: '380001',
                city: 'Ahmedabad',
                state: 'Gujarat',
                district: 'Ahmedabad',
                region: 'West',
                country: 'India'
            },
            '302001': {
                pinCode: '302001',
                city: 'Jaipur',
                state: 'Rajasthan',
                district: 'Jaipur',
                region: 'North',
                country: 'India'
            },
            '226001': {
                pinCode: '226001',
                city: 'Lucknow',
                state: 'Uttar Pradesh',
                district: 'Lucknow',
                region: 'North',
                country: 'India'
            }
        }

        // Return mock data if available, otherwise return generic info
        if (mockData[pinCode]) {
            return mockData[pinCode]
        }

        // For unknown PIN codes, return basic structure
        // In production, this would make an API call to get real data
        return {
            pinCode,
            city: 'Unknown',
            state: 'Unknown',
            district: 'Unknown',
            region: 'Unknown',
            country: 'India'
        }
    }

    /**
     * Validate PIN code format
     */
    static isValidFormat(pinCode: string): boolean {
        return /^\d{6}$/.test(pinCode)
    }

    /**
     * Get list of Indian states
     */
    static getIndianStates(): string[] {
        return [
            'Andhra Pradesh',
            'Arunachal Pradesh',
            'Assam',
            'Bihar',
            'Chhattisgarh',
            'Delhi',
            'Goa',
            'Gujarat',
            'Haryana',
            'Himachal Pradesh',
            'Jharkhand',
            'Karnataka',
            'Kerala',
            'Madhya Pradesh',
            'Maharashtra',
            'Manipur',
            'Meghalaya',
            'Mizoram',
            'Nagaland',
            'Odisha',
            'Punjab',
            'Rajasthan',
            'Sikkim',
            'Tamil Nadu',
            'Telangana',
            'Tripura',
            'Uttar Pradesh',
            'Uttarakhand',
            'West Bengal',
            // Union Territories
            'Andaman and Nicobar Islands',
            'Chandigarh',
            'Dadra and Nagar Haveli and Daman and Diu',
            'Jammu and Kashmir',
            'Ladakh',
            'Lakshadweep',
            'Puducherry'
        ]
    }
}