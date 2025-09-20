import { createAdminHandler, createSuccessResponse } from "@/lib/api-middleware"

// Example protected admin endpoint
const handler = createAdminHandler(async (request) => {
  return createSuccessResponse({
    message: "Admin access granted",
    user: request.user,
    timestamp: new Date().toISOString(),
  })
}, {
  rateLimit: "strict"
})

export { handler as GET, handler as POST }