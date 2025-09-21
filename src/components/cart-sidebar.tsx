'use client'

import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { X, Plus, Minus, ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store'
import { formatPrice } from '@/lib/utils'
import { useRouter } from 'next/navigation'

export function CartSidebar() {
  const router = useRouter()
  const { items, isOpen, toggleCart, updateQuantity, removeItem, getTotalPrice } = useCartStore()
  const totalPrice = getTotalPrice()

  const handleCheckout = () => {
    toggleCart()
    router.push('/checkout')
  }

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={toggleCart}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gradient-to-br from-princess-pink/20 via-fairy-purple/20 to-magic-blue/20 backdrop-blur-sm transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col overflow-y-scroll bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 shadow-2xl border-l-4 border-princess-pink">
                    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-2xl font-playful font-bold bg-gradient-to-r from-princess-pink to-fairy-purple bg-clip-text text-transparent">
                          🛍️ Magic Cart ✨
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <Button
                            variant="ghost"
                            onClick={toggleCart}
                            className="-m-2 p-2 hover:bg-princess-pink/10 rounded-full transition-all duration-300"
                          >
                            <X className="h-6 w-6 text-fairy-purple" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-8">
                        <div className="flow-root">
                          {items.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12">
                              <div className="text-6xl mb-4">🛍️</div>
                              <p className="text-fairy-purple font-playful font-bold text-lg text-center mb-2">
                                Your magic cart is empty! ✨
                              </p>
                              <p className="text-fairy-purple font-cute text-center mb-6">
                                Add some magical dresses to get started!
                              </p>
                              <Button
                                onClick={toggleCart}
                                className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold rounded-full px-6 py-3 hover:shadow-lg transition-all duration-300"
                              >
                                <span className="mr-2">👗</span>
                                Continue Shopping
                                <span className="ml-2">✨</span>
                              </Button>
                            </div>
                          ) : (
                            <ul role="list" className="-my-6 divide-y divide-gray-200">
                              {items.map((item) => (
                                <li key={item.id} className="flex py-6">
                                  <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                                    <Image
                                      src={item.images?.[0] || '/api/placeholder/96/96'}
                                      alt={item.name}
                                      width={96}
                                      height={96}
                                      className="h-full w-full object-cover object-center"
                                    />
                                  </div>

                                  <div className="ml-4 flex flex-1 flex-col">
                                    <div>
                                      <div className="flex justify-between text-base font-medium text-gray-900">
                                        <h3>{item.name}</h3>
                                        <p className="ml-4">{item.formattedPrice || formatPrice(item.price)}</p>
                                      </div>
                                      <p className="mt-1 text-sm text-gray-500">
                                        {item.category}
                                        {item.size && <span className="ml-2">• Size: {item.size}</span>}
                                        {item.color && <span className="ml-2">• {item.color}</span>}
                                      </p>
                                    </div>
                                    <div className="flex flex-1 items-end justify-between text-sm">
                                      <div className="flex items-center space-x-2">
                                        <Button
                                          variant="outline"
                                          size="icon"
                                          className="h-8 w-8"
                                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.size, item.color)}
                                        >
                                          <Minus className="h-3 w-3" />
                                        </Button>
                                        <span className="text-gray-500 min-w-[2rem] text-center">
                                          {item.quantity}
                                        </span>
                                        <Button
                                          variant="outline"
                                          size="icon"
                                          className="h-8 w-8"
                                          onClick={() => updateQuantity(item.id, item.quantity + 1, item.size, item.color)}
                                          disabled={!!(item.maxQuantity && item.quantity >= item.maxQuantity)}
                                        >
                                          <Plus className="h-3 w-3" />
                                        </Button>
                                      </div>

                                      <div className="flex">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => removeItem(item.id, item.size, item.color)}
                                          className="text-indigo-600 hover:text-indigo-500"
                                        >
                                          Remove
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>

                    {items.length > 0 && (
                      <div className="border-t-2 border-princess-pink/20 px-4 py-6 sm:px-6 bg-white/80 backdrop-blur-sm">
                        <div className="flex justify-between text-lg font-playful font-bold">
                          <p className="text-fairy-purple">Subtotal:</p>
                          <p className="text-princess-pink">{formatPrice(totalPrice)}</p>
                        </div>
                        <p className="mt-2 text-sm font-cute text-fairy-purple text-center">
                          🚚 Free shipping on orders over $50! ✨
                        </p>
                        <div className="mt-6">
                          <Button
                            onClick={handleCheckout}
                            className="w-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                          >
                            <span className="mr-2">💳</span>
                            Magical Checkout
                            <span className="ml-2">✨</span>
                          </Button>
                        </div>
                        <div className="mt-4 flex justify-center text-center">
                          <Button
                            variant="ghost"
                            onClick={toggleCart}
                            className="font-cute font-medium text-fairy-purple hover:text-princess-pink"
                          >
                            <span className="mr-2">👗</span>
                            Continue Shopping
                            <span className="ml-2">→</span>
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  )
}