"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Shield, Home, LogOut } from "lucide-react"

export default function UnauthorizedPage() {
  const { data: session } = useSession()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 text-red-600 mb-4">
            <Shield className="h-16 w-16" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Access Denied
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            You don't have permission to access this page.
          </p>
          
          {session && (
            <div className="mt-4 p-4 bg-gray-100 rounded-lg">
              <p className="text-sm text-gray-700">
                Signed in as: <span className="font-medium">{session.user?.email}</span>
              </p>
              <p className="text-sm text-gray-700">
                Role: <span className="font-medium capitalize">{session.user?.role}</span>
              </p>
            </div>
          )}
        </div>
        
        <div className="mt-8 space-y-4">
          <Link href="/">
            <Button className="w-full">
              <Home className="h-4 w-4 mr-2" />
              Return to Homepage
            </Button>
          </Link>
          
          {session ? (
            <>
              <Link href="/account">
                <Button variant="outline" className="w-full">
                  My Account
                </Button>
              </Link>
              
              <Button 
                variant="outline" 
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </>
          ) : (
            <Link href="/auth/signin">
              <Button variant="outline" className="w-full">
                Sign In
              </Button>
            </Link>
          )}
        </div>
        
        <div className="text-center">
          <p className="text-xs text-gray-500">
            If you believe this is an error, please contact support.
          </p>
        </div>
      </div>
    </div>
  )
}