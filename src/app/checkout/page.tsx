'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, CreditCard, Truck, Shield, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCartStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface CheckoutFormData {
  // Princess Information
  princessName: string
  princessAge: string

  // Parent Information
  parentName: string
  parentEmail: string
  parentPhone: string

  // Shipping Address
  address: string
  city: string
  state: string
  zipCode: string
  country: string

  // Payment Information
  paymentMethod: 'credit' | 'paypal' | 'apple-pay'
  cardNumber: string
  expiryDate: string
  cvv: string
  cardName: string

  // Special Instructions
  specialInstructions: string
  giftWrap: boolean
  giftMessage: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotalPrice, clearCart } = useCartStore()

  const [isProcessing, setIsProcessing] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [orderDetails, setOrderDetails] = useState<any>(null)

  const [formData, setFormData] = useState<CheckoutFormData>({
    princessName: '',
    princessAge: '',
    parentName: '',
    parentEmail: '',
    parentPhone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    paymentMethod: 'credit',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    specialInstructions: '',
    giftWrap: false,
    giftMessage: ''
  })

  const totalPrice = getTotalPrice()
  const shippingCost = totalPrice > 50 ? 0 : 9.99
  const tax = totalPrice * 0.08
  const finalTotal = totalPrice + shippingCost + tax

  const handleInputChange = (field: keyof CheckoutFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmitOrder = async () => {
    setIsProcessing(true)

    try {
      // Prepare order data
      const orderData = {
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color
        })),
        customerInfo: {
          parentName: formData.parentName,
          parentEmail: formData.parentEmail,
          parentPhone: formData.parentPhone,
          princessName: formData.princessName,
          princessAge: formData.princessAge
        },
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country
        },
        paymentMethod: formData.paymentMethod,
        subtotal: totalPrice,
        tax: tax,
        shipping: shippingCost,
        total: finalTotal + (formData.giftWrap ? 5.99 : 0),
        specialInstructions: formData.specialInstructions,
        giftWrap: formData.giftWrap,
        giftMessage: formData.giftMessage
      };

      // Create order via API
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setOrderNumber(result.order.orderNumber);
        setOrderDetails(result.order);
        clearCart();
        setOrderComplete(true);
      } else {
        throw new Error(result.error || 'Failed to create order');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to process order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center bg-white/90 backdrop-blur-sm rounded-3xl p-12 border-2 border-princess-pink/20 shadow-xl">
          <div className="text-6xl mb-4">🛍️</div>
          <h1 className="text-2xl font-playful font-bold text-fairy-purple mb-4">
            Your magic cart is empty! ✨
          </h1>
          <p className="text-fairy-purple font-cute mb-6">
            Add some magical dresses to start your checkout journey!
          </p>
          <Button
            onClick={() => router.push('/products')}
            className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold rounded-full px-8 py-3"
          >
            <span className="mr-2">👗</span>
            Shop Magical Dresses
            <span className="ml-2">✨</span>
          </Button>
        </div>
      </div>
    )
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 flex items-center justify-center">
        <motion.div
          className="text-center bg-white/90 backdrop-blur-sm rounded-3xl p-12 border-2 border-princess-pink/20 shadow-xl max-w-2xl mx-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="text-8xl mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            🎉
          </motion.div>

          <h1 className="text-4xl font-playful font-bold bg-gradient-to-r from-princess-pink to-fairy-purple bg-clip-text text-transparent mb-4">
            Order Complete! ✨
          </h1>

          <div className="bg-gradient-to-r from-mint-green/20 to-sky-blue/20 rounded-2xl p-6 mb-6">
            <p className="text-fairy-purple font-cute text-lg mb-2">
              Thank you for your magical order!
            </p>
            <p className="text-2xl font-playful font-bold text-princess-pink mb-3">
              Order #{orderNumber}
            </p>
            <div className="text-sm text-fairy-purple space-y-1">
              <p>📧 Confirmation email sent</p>
              <p>💰 Total: ${(finalTotal + (formData.giftWrap ? 5.99 : 0)).toFixed(2)}</p>
              <p>📦 {items.reduce((sum, item) => sum + item.quantity, 0)} items ordered</p>
            </div>
          </div>

          <div className="space-y-4 text-left mb-8">
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-6 w-6 text-mint-green" />
              <span className="font-cute text-fairy-purple">Order confirmed and being prepared</span>
            </div>
            <div className="flex items-center space-x-3">
              <Truck className="h-6 w-6 text-mint-green" />
              <span className="font-cute text-fairy-purple">Free shipping - arrives in 3-5 business days</span>
            </div>
            <div className="flex items-center space-x-3">
              <Shield className="h-6 w-6 text-mint-green" />
              <span className="font-cute text-fairy-purple">Order confirmation sent to your email</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/account/orders')}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold rounded-full px-8 py-3"
            >
              <span className="mr-2">📋</span>
              View Order Details
            </Button>
            <Button
              onClick={() => router.push('/products')}
              variant="outline"
              className="border-2 border-princess-pink text-fairy-purple font-playful font-bold rounded-full px-8 py-3"
            >
              <span className="mr-2">👗</span>
              Continue Shopping
            </Button>
          </div>

          <div className="mt-6 text-center">
            <Button
              onClick={() => router.push('/')}
              variant="ghost"
              className="text-fairy-purple hover:text-princess-pink font-cute"
            >
              <span className="mr-2">🏠</span>
              Back to Home
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b-2 border-princess-pink/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={() => router.back()}
              variant="ghost"
              className="text-fairy-purple hover:text-princess-pink"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-playful font-bold bg-gradient-to-r from-princess-pink to-fairy-purple bg-clip-text text-transparent">
              ✨ Magical Checkout ✨
            </h1>
            <div className="w-20" /> {/* Spacer */}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Step 1: Princess & Parent Information */}
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl font-playful font-bold text-fairy-purple mb-6 flex items-center">
                <span className="text-3xl mr-3">👑</span>
                Princess & Parent Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Princess Name *"
                  type="text"
                  value={formData.princessName}
                  onChange={(e) => handleInputChange('princessName', e.target.value)}
                  placeholder="Enter princess name ✨"
                />

                <Select
                  label="Princess Age"
                  value={formData.princessAge}
                  onChange={(e) => handleInputChange('princessAge', e.target.value)}
                >
                  <option value="">Select age</option>
                  <option value="2">2 years old</option>
                  <option value="3">3 years old</option>
                  <option value="4">4 years old</option>
                  <option value="5">5 years old</option>
                  <option value="6">6 years old</option>
                  <option value="7">7 years old</option>
                  <option value="8">8 years old</option>
                </Select>

                <Input
                  label="Parent Name *"
                  type="text"
                  value={formData.parentName}
                  onChange={(e) => handleInputChange('parentName', e.target.value)}
                  placeholder="Enter parent name"
                />

                <Input
                  label="Parent Email *"
                  type="email"
                  value={formData.parentEmail}
                  onChange={(e) => handleInputChange('parentEmail', e.target.value)}
                  placeholder="Enter email address"
                />

                <div className="md:col-span-2">
                  <Input
                    label="Phone Number"
                    type="tel"
                    value={formData.parentPhone}
                    onChange={(e) => handleInputChange('parentPhone', e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </motion.div>

            {/* Step 2: Shipping Address */}
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-2xl font-playful font-bold text-fairy-purple mb-6 flex items-center">
                <span className="text-3xl mr-3">🏠</span>
                Shipping Address
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                    placeholder="Enter street address"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                      State *
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                      placeholder="State"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                      ZIP Code *
                    </label>
                    <input
                      type="text"
                      value={formData.zipCode}
                      onChange={(e) => handleInputChange('zipCode', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                      placeholder="ZIP"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Step 3: Payment Information */}
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-playful font-bold text-fairy-purple mb-6 flex items-center">
                <span className="text-3xl mr-3">💳</span>
                Payment Information
              </h2>

              {/* Payment Method Selection */}
              <div className="mb-6">
                <label className="block text-sm font-playful font-bold text-fairy-purple mb-3">
                  Payment Method
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'credit', label: 'Credit Card', icon: '💳' },
                    { id: 'paypal', label: 'PayPal', icon: '🅿️' },
                    { id: 'apple-pay', label: 'Apple Pay', icon: '🍎' }
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => handleInputChange('paymentMethod', method.id as any)}
                      className={`p-4 rounded-2xl border-2 transition-all ${formData.paymentMethod === method.id
                        ? 'border-princess-pink bg-princess-pink/10'
                        : 'border-gray-200 hover:border-princess-pink/50'
                        }`}
                    >
                      <div className="text-2xl mb-2">{method.icon}</div>
                      <div className="font-playful font-bold text-fairy-purple">{method.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Credit Card Fields */}
              {formData.paymentMethod === 'credit' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                      Card Number *
                    </label>
                    <input
                      type="text"
                      value={formData.cardNumber}
                      onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                      placeholder="1234 5678 9012 3456"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                        Expiry Date *
                      </label>
                      <input
                        type="text"
                        value={formData.expiryDate}
                        onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                        placeholder="MM/YY"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                        CVV *
                      </label>
                      <input
                        type="text"
                        value={formData.cvv}
                        onChange={(e) => handleInputChange('cvv', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                        placeholder="123"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                      Name on Card *
                    </label>
                    <input
                      type="text"
                      value={formData.cardName}
                      onChange={(e) => handleInputChange('cardName', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-full focus:border-princess-pink focus:outline-none font-cute"
                      placeholder="Enter name as on card"
                    />
                  </div>
                </div>
              )}
            </motion.div>

            {/* Step 4: Special Options */}
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-2xl font-playful font-bold text-fairy-purple mb-6 flex items-center">
                <span className="text-3xl mr-3">🎁</span>
                Special Options
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.giftWrap}
                      onChange={(e) => handleInputChange('giftWrap', e.target.checked)}
                      className="w-5 h-5 text-princess-pink border-2 border-princess-pink/30 rounded focus:ring-princess-pink"
                    />
                    <span className="font-playful font-bold text-fairy-purple">
                      🎀 Add magical gift wrapping (+$5.99)
                    </span>
                  </label>
                </div>

                {formData.giftWrap && (
                  <div>
                    <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                      Gift Message
                    </label>
                    <textarea
                      value={formData.giftMessage}
                      onChange={(e) => handleInputChange('giftMessage', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-2xl focus:border-princess-pink focus:outline-none font-cute"
                      rows={3}
                      placeholder="Enter a magical message for the little princess..."
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-playful font-bold text-fairy-purple mb-2">
                    Special Instructions
                  </label>
                  <textarea
                    value={formData.specialInstructions}
                    onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-princess-pink/30 rounded-2xl focus:border-princess-pink focus:outline-none font-cute"
                    rows={3}
                    placeholder="Any special delivery instructions..."
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg sticky top-24"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className="text-2xl font-playful font-bold text-fairy-purple mb-6 flex items-center">
                <span className="text-3xl mr-3">📋</span>
                Order Summary
              </h2>

              {/* Cart Items */}
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl">
                    <Image
                      src={item.images[0] || '/placeholder-product.jpg'}
                      alt={item.name}
                      width={60}
                      height={60}
                      className="rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="font-playful font-bold text-fairy-purple text-sm">{item.name}</h4>
                      <p className="text-xs text-fairy-purple font-cute">
                        Qty: {item.quantity}
                        {item.size && ` • Size: ${item.size}`}
                        {item.color && ` • ${item.color}`}
                      </p>
                      <p className="font-playful font-bold text-princess-pink">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 border-t-2 border-princess-pink/20 pt-6">
                <div className="flex justify-between font-cute">
                  <span className="text-fairy-purple">Subtotal:</span>
                  <span className="text-fairy-purple">${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-cute">
                  <span className="text-fairy-purple">Shipping:</span>
                  <span className="text-fairy-purple">
                    {shippingCost === 0 ? 'FREE 🚚' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between font-cute">
                  <span className="text-fairy-purple">Tax:</span>
                  <span className="text-fairy-purple">${tax.toFixed(2)}</span>
                </div>
                {formData.giftWrap && (
                  <div className="flex justify-between font-cute">
                    <span className="text-fairy-purple">Gift Wrap:</span>
                    <span className="text-fairy-purple">$5.99</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-playful font-bold border-t-2 border-princess-pink/20 pt-3">
                  <span className="text-fairy-purple">Total:</span>
                  <span className="text-princess-pink">
                    ${(finalTotal + (formData.giftWrap ? 5.99 : 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Place Order Button */}
              <Button
                onClick={handleSubmitOrder}
                disabled={isProcessing || !formData.princessName || !formData.parentName || !formData.parentEmail}
                className="w-full mt-8 bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Magic...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Complete Order</span>
                    <span className="text-xl">✨</span>
                  </div>
                )}
              </Button>

              {/* Security Notice */}
              <div className="mt-6 p-4 bg-mint-green/10 rounded-2xl">
                <div className="flex items-center space-x-2 text-sm font-cute text-fairy-purple">
                  <Shield className="h-4 w-4 text-mint-green" />
                  <span>Secure checkout protected by SSL encryption</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}