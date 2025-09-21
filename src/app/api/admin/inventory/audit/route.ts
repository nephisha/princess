import { InventoryService } from '@/lib/services/inventory-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse, AuthenticatedRequest } from '@/lib/api-middleware';

// GET - Get inventory audit history (admin only)
const getHandler = createAdminHandler(async (request: AuthenticatedRequest) => {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');
        const size = searchParams.get('size');
        const limit = parseInt(searchParams.get('limit') || '50');

        let auditLogs;

        if (productId && size) {
            // Get audit history for specific product and size
            auditLogs = await InventoryService.getAuditHistoryBySize(productId, size, limit);
        } else if (productId) {
            // Get audit history for specific product
            auditLogs = await InventoryService.getAuditHistory(productId, limit);
        } else {
            // Get recent audit logs across all products
            auditLogs = await InventoryService.getRecentAuditLogs(limit);
        }

        return createSuccessResponse({
            success: true,
            auditLogs,
            count: auditLogs.length,
        });
    } catch (error) {
        console.error('Error fetching inventory audit history:', error);
        return createErrorResponse('Failed to fetch inventory audit history', 500);
    }
});

export { getHandler as GET };