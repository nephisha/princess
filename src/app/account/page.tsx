"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Calendar, Shield } from "lucide-react"
import { CustomerDashboard } from "@/components/customer-dashboard"
import { AccountDataLinker } from "@/components/account-data-linker"



export default function AccountPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return // Still loading
    if (!session) {
      router.push("/auth/signin?callbackUrl=/account")
      return
    }
  }, [session, status, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading your account...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          {/* Header */}
          <div className="px-6 py-8 border-b border-gray-200">
            <div className="flex items-center">
              <div className="h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-indigo-600" />
              </div>
              <div className="ml-6">
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome, {session.user?.name}
                </h1>
                <p className="text-gray-600">Manage your account and preferences</p>
                <div className="mt-2 flex items-center space-x-2">
                  <Badge
                    variant={session.user?.role === 'admin' ? 'default' : 'secondary'}
                    className={session.user?.role === 'admin' ? 'bg-purple-100 text-purple-800' : ''}
                  >
                    {session.user?.role === 'admin' ? (
                      <>
                        <Shield className="h-3 w-3 mr-1" />
                        Admin
                      </>
                    ) : (
                      'Customer'
                    )}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="px-6 py-8">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Account Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center">
                  <User className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Full Name</p>
                    <p className="text-sm text-gray-600">{session.user?.name}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email Address</p>
                    <p className="text-sm text-gray-600">{session.user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Shield className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Account Type</p>
                    <p className="text-sm text-gray-600 capitalize">{session.user?.role}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Account Status</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Email Verified</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Verified
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Account Active</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Active
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Data Linker */}
          <div className="px-6 py-8 border-t border-gray-200">
            <AccountDataLinker />
          </div>

          {/* Quick Actions */}
          <div className="px-6 py-8 border-t border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Quick Actions</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {session.user?.role === 'admin' && (
                <Link href="/admin">
                  <Button className="justify-start h-auto p-4 w-full">
                    <div className="text-left">
                      <div className="font-medium">Admin Dashboard</div>
                      <div className="text-sm opacity-75">Manage products and orders</div>
                    </div>
                  </Button>
                </Link>
              )}

              <Link href="/account/profile">
                <Button variant="outline" className="justify-start h-auto p-4 w-full">
                  <div className="text-left">
                    <div className="font-medium">Edit Profile</div>
                    <div className="text-sm opacity-75">Update your personal information</div>
                  </div>
                </Button>
              </Link>



              <Link href="/account/orders">
                <Button variant="outline" className="justify-start h-auto p-4 w-full">
                  <div className="text-left">
                    <div className="font-medium">Order History</div>
                    <div className="text-sm opacity-75">View your past orders</div>
                  </div>
                </Button>
              </Link>

              <Link href="/account/wishlist">
                <Button variant="outline" className="justify-start h-auto p-4 w-full">
                  <div className="text-left">
                    <div className="font-medium">My Wishlist</div>
                    <div className="text-sm opacity-75">View saved items</div>
                  </div>
                </Button>
              </Link>

              <Link href="/account/settings">
                <Button variant="outline" className="justify-start h-auto p-4 w-full">
                  <div className="text-left">
                    <div className="font-medium">Account Settings</div>
                    <div className="text-sm opacity-75">Manage preferences and security</div>
                  </div>
                </Button>
              </Link>
            </div>
          </div>

          {/* Customer Dashboard */}
          <div className="px-6 py-8 border-t border-gray-200">
            <CustomerDashboard userEmail={session.user?.email} />
          </div>

          {/* Recent Activity */}
          <div className="px-6 py-8 border-t border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Recent Activity</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Account created</p>
                    <p className="text-sm text-gray-600">Welcome to our platform!</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">Today</span>
              </div>

              <div className="text-center py-8 text-gray-500">
                <p>No recent activity to show</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}