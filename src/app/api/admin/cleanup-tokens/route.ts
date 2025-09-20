import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { TokenCleanupService } from "@/lib/token-cleanup"

export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated and is admin
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get token stats before cleanup
    const statsBefore = await TokenCleanupService.getTokenStats()
    
    // Perform cleanup
    await TokenCleanupService.cleanupExpiredTokens()
    
    // Get token stats after cleanup
    const statsAfter = await TokenCleanupService.getTokenStats()
    
    return NextResponse.json({
      message: "Token cleanup completed successfully",
      before: statsBefore,
      after: statsAfter,
      cleaned: {
        verificationTokens: statsBefore.verificationTokens.expired,
        resetTokens: statsBefore.resetTokens.expired
      }
    })
    
  } catch (error) {
    console.error("Token cleanup error:", error)
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated and is admin
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get current token statistics
    const stats = await TokenCleanupService.getTokenStats()
    
    return NextResponse.json({
      message: "Token statistics retrieved successfully",
      stats
    })
    
  } catch (error) {
    console.error("Token stats error:", error)
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}