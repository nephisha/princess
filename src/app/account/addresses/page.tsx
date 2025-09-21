"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

interface Address {
  id: string
  type: 'shipping' | 'billing'
  firstName: string
  lastName: string
  company?: string
  address1: string
  address2?: string
  city: string
  state: string
  postalCode: string
  country: string
  phone?: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

interface AddressFormData {
  type: 'shipping' | 'billing'
  firstName: string
  lastName: string
  company: string
  address1: string
  address2: string
  city: string
  state: string
  postalCode: string
  phone: string
  isDefault: boolean
}

interface PinCodeInfo {
  pinCode: string
  city: string
  state: string
  district: string
  region: string
  country: string
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry'
]

export default function AddressesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [pinCodeLookup, setPinCodeLookup] = useState<PinCodeInfo | null>(null)
  const [isLookingUpPinCode, setIsLookingUpPinCode] = useState(false)

  const [formData, setFormData] = useState<AddressFormData>({
    type: 'shipping',
    firstName: "",
    lastName: "",
    company: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
    isDefault: false,
  })

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    }
  }, [status, router])

  // Fetch addresses
  useEffect(() => {
    if (session?.user?.email) {
      fetchAddresses()
    }
  }, [session])

  const fetchAddresses = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/customers/addresses")

      if (!response.ok) {
        throw new Error("Failed to fetch addresses")
      }

      const data = await response.json()
      setAddresses(data.addresses)
    } catch (error) {
      console.error("Error fetching addresses:", error)
      setError("Failed to load addresses")
    } finally {
      setIsLoading(false)
    }
  }

  const lookupPinCode = async (pinCode: string) => {
    if (pinCode.length !== 6 || !/^\d{6}$/.test(pinCode)) {
      setPinCodeLookup(null)
      return
    }

    try {
      setIsLookingUpPinCode(true)
      const response = await fetch(`/api/pincode/${pinCode}`)

      if (response.ok) {
        const data = await response.json()
        setPinCodeLookup(data.pinCodeInfo)

        // Auto-fill city and state if found
        if (data.pinCodeInfo.city !== 'Unknown') {
          setFormData(prev => ({
            ...prev,
            city: data.pinCodeInfo.city,
            state: data.pinCodeInfo.state,
          }))
        }
      } else {
        setPinCodeLookup(null)
      }
    } catch (error) {
      console.error("Error looking up PIN code:", error)
      setPinCodeLookup(null)
    } finally {
      setIsLookingUpPinCode(false)
    }
  }

  const handlePinCodeChange = (pinCode: string) => {
    setFormData(prev => ({ ...prev, postalCode: pinCode }))

    // Debounce PIN code lookup
    const timeoutId = setTimeout(() => {
      lookupPinCode(pinCode)
    }, 500)

    return () => clearTimeout(timeoutId)
  }

  const resetForm = () => {
    setFormData({
      type: 'shipping',
      firstName: "",
      lastName: "",
      company: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      postalCode: "",
      phone: "",
      isDefault: false,
    })
    setEditingAddress(null)
    setPinCodeLookup(null)
  }

  const handleEdit = (address: Address) => {
    setEditingAddress(address)
    setFormData({
      type: address.type,
      firstName: address.firstName,
      lastName: address.lastName,
      company: address.company || "",
      address1: address.address1,
      address2: address.address2 || "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      phone: address.phone || "",
      isDefault: address.isDefault,
    })
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const url = editingAddress
        ? `/api/customers/addresses/${editingAddress.id}`
        : "/api/customers/addresses"

      const method = editingAddress ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to save address")
      }

      setSuccess(editingAddress ? "Address updated successfully!" : "Address created successfully!")
      setShowForm(false)
      resetForm()
      fetchAddresses()
    } catch (error: any) {
      setError(error.message || "Failed to save address")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (addressId: string) => {
    if (!confirm("Are you sure you want to delete this address?")) {
      return
    }

    try {
      const response = await fetch(`/api/customers/addresses/${addressId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete address")
      }

      setSuccess("Address deleted successfully!")
      fetchAddresses()
    } catch (error: any) {
      setError(error.message || "Failed to delete address")
    }
  }

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading addresses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Addresses</h1>
              <p className="text-gray-600">Manage your shipping and billing addresses</p>
            </div>
            <Button
              onClick={() => {
                resetForm()
                setShowForm(true)
              }}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Add New Address
            </Button>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded">
                {success}
              </div>
            )}

            {/* Address Form */}
            {showForm && (
              <div className="mb-8 bg-gray-50 p-6 rounded-lg">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  {editingAddress ? "Edit Address" : "Add New Address"}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'shipping' | 'billing' }))}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    >
                      <option value="shipping">Shipping Address</option>
                      <option value="billing">Billing Address</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">First Name</label>
                      <Input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Last Name</label>
                      <Input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company (Optional)</label>
                    <Input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address Line 1</label>
                    <Input
                      type="text"
                      required
                      value={formData.address1}
                      onChange={(e) => setFormData(prev => ({ ...prev, address1: e.target.value }))}
                      className="mt-1"
                      placeholder="House/Flat number, Building name, Street"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address Line 2 (Optional)</label>
                    <Input
                      type="text"
                      value={formData.address2}
                      onChange={(e) => setFormData(prev => ({ ...prev, address2: e.target.value }))}
                      className="mt-1"
                      placeholder="Area, Landmark"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">PIN Code</label>
                      <Input
                        type="text"
                        required
                        maxLength={6}
                        value={formData.postalCode}
                        onChange={(e) => handlePinCodeChange(e.target.value)}
                        className="mt-1"
                        placeholder="110001"
                      />
                      {isLookingUpPinCode && (
                        <p className="mt-1 text-sm text-gray-500">Looking up PIN code...</p>
                      )}
                      {pinCodeLookup && pinCodeLookup.city !== 'Unknown' && (
                        <p className="mt-1 text-sm text-green-600">
                          Found: {pinCodeLookup.city}, {pinCodeLookup.state}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">City</label>
                      <Input
                        type="text"
                        required
                        value={formData.city}
                        onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">State</label>
                      <select
                        required
                        value={formData.state}
                        onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                      >
                        <option value="">Select State</option>
                        {INDIAN_STATES.map(state => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="mt-1"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      id="isDefault"
                      type="checkbox"
                      checked={formData.isDefault}
                      onChange={(e) => setFormData(prev => ({ ...prev, isDefault: e.target.checked }))}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isDefault" className="ml-2 block text-sm text-gray-700">
                      Set as default {formData.type} address
                    </label>
                  </div>

                  <div className="flex space-x-4">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      {isSubmitting ? "Saving..." : (editingAddress ? "Update Address" : "Add Address")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowForm(false)
                        resetForm()
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Address List */}
            <div className="space-y-4">
              {addresses.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No addresses found. Add your first address to get started.</p>
                </div>
              ) : (
                addresses.map((address) => (
                  <div key={address.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded ${address.type === 'shipping'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                            }`}>
                            {address.type === 'shipping' ? 'Shipping' : 'Billing'}
                          </span>
                          {address.isDefault && (
                            <span className="px-2 py-1 text-xs font-medium rounded bg-indigo-100 text-indigo-800">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-gray-900">
                          {address.firstName} {address.lastName}
                        </p>
                        {address.company && (
                          <p className="text-gray-600">{address.company}</p>
                        )}
                        <p className="text-gray-600">
                          {address.address1}
                          {address.address2 && `, ${address.address2}`}
                        </p>
                        <p className="text-gray-600">
                          {address.city}, {address.state} {address.postalCode}
                        </p>
                        {address.phone && (
                          <p className="text-gray-600">{address.phone}</p>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(address)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(address.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}