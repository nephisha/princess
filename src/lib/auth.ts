import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { prisma } from "./database"

// Validation schemas
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["customer", "admin"]).default("customer"),
})

// Database user interface (matches Prisma User model)
interface User {
  id: string
  email: string
  passwordHash: string
  role: string
  emailVerified: boolean
  createdAt: Date
  updatedAt: Date
}

// Extended user interface for authentication responses
interface AuthUser {
  id: string
  email: string
  name?: string
  role: string
}

// Helper functions
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

async function findUserByEmail(email: string): Promise<User | null> {
  try {
    // First check if it's an admin user
    const user = await prisma.user.findUnique({
      where: { email }
    })
    
    if (user) {
      return user
    }

    // If not found in users table, check customers table
    const customer = await prisma.customer.findUnique({
      where: { email }
    })

    if (customer && customer.passwordHash) {
      // Convert customer to user format for authentication
      return {
        id: customer.id,
        email: customer.email,
        passwordHash: customer.passwordHash,
        role: 'customer',
        emailVerified: customer.emailVerified,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      }
    }

    return null
  } catch (error) {
    console.error("Error finding user by email:", error)
    return null
  }
}

async function createUser(userData: z.infer<typeof registerSchema>): Promise<User> {
  try {
    const hashedPassword = await hashPassword(userData.password)
    const newUser = await prisma.user.create({
      data: {
        email: userData.email,
        passwordHash: hashedPassword,
        role: userData.role,
      }
    })
    return newUser
  } catch (error) {
    console.error("Error creating user:", error)
    throw new Error("Failed to create user")
  }
}

// Build providers array conditionally
const providers: any[] = [
  CredentialsProvider({
    id: "credentials",
    name: "Email and Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" }
    },
    async authorize(credentials) {
      try {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required")
        }

        // Validate input
        const validatedData = loginSchema.parse({
          email: credentials.email,
          password: credentials.password,
        })

        // Find user
        const user = await findUserByEmail(validatedData.email)
        if (!user) {
          throw new Error("Invalid email or password")
        }

        // Verify password
        const isValidPassword = await verifyPassword(validatedData.password, user.passwordHash)
        if (!isValidPassword) {
          throw new Error("Invalid email or password")
        }

        // Return user object (password excluded)
        return {
          id: user.id,
          email: user.email,
          name: user.email, // Use email as name for now, can be enhanced later
          role: user.role,
        }
      } catch (error) {
        console.error("Authentication error:", error)
        return null
      }
    }
  })
]

// Only add Google provider if credentials are configured
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  )
}

export const authOptions: NextAuthOptions = {
  providers,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // Add role and other user data to JWT token
      if (user) {
        token.role = user.role
        token.id = user.id
      }
      
      // Handle Google OAuth
      if (account?.provider === "google" && user) {
        // Check if user exists, if not create them as customer
        let existingUser = await findUserByEmail(user.email!)
        if (!existingUser) {
          // For OAuth users, create with a random password hash since they won't use it
          const randomPassword = Math.random().toString(36).substring(2, 15)
          existingUser = await createUser({
            email: user.email!,
            password: randomPassword,
            role: "customer",
          })
        }
        token.role = existingUser.role
        token.id = existingUser.id
      }
      
      return token
    },
    async session({ session, token }) {
      // Add role and id to session
      if (token) {
        session.user.role = token.role as string
        session.user.id = token.id as string
      }
      return session
    },
    async signIn({ user, account, profile }) {
      // Allow sign in
      return true
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  events: {
    async signIn({ user, account, profile }) {
      console.log(`User ${user.email} signed in with ${account?.provider}`)
    },
    async signOut({ session, token }) {
      console.log(`User signed out`)
    },
  },
  debug: process.env.NODE_ENV === "development",
}

// Export helper functions for registration
export { registerSchema, createUser, findUserByEmail, hashPassword, verifyPassword }