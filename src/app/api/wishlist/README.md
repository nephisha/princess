# Wishlist API Documentation

This document describes the wishlist API endpoints that provide CRUD operations for customer wishlists, including add/remove functionality, wishlist sharing capabilities, and synchronization for authenticated users.

## Authentication

All endpoints except `/api/wishlist/public` require authentication. The API uses NextAuth.js session-based authentication with JWT tokens.

## Endpoints

### 1. Get Customer's Wishlists

**GET** `/api/wishlist`

Returns all wishlists for the authenticated customer.

**Query Parameters:**
- `includeItems` (boolean, default: true) - Whether to include wishlist items
- `page` (number, default: 1) - Page number for pagination
- `limit` (number, default: 20) - Items per page

**Response:**
```json
{
  "wishlists": [
    {
      "id": "uuid",
      "customerId": "uuid",
      "name": "My Wishlist",
      "isDefault": true,
      "isPublic": false,
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T00:00:00Z",
      "items": [
        {
          "id": "uuid",
          "productId": "uuid",
          "size": "M",
          "color": "Red",
          "addedAt": "2023-01-01T00:00:00Z",
          "product": {
            "id": "uuid",
            "name": "Product Name",
            "price": 29.99,
            "images": ["image1.jpg"]
          }
        }
      ]
    }
  ],
  "total": 1
}
```

### 2. Create New Wishlist

**POST** `/api/wishlist`

Creates a new wishlist for the authenticated customer.

**Request Body:**
```json
{
  "name": "My New Wishlist",
  "isDefault": false,
  "isPublic": false
}
```

**Response:**
```json
{
  "id": "uuid",
  "customerId": "uuid",
  "name": "My New Wishlist",
  "isDefault": false,
  "isPublic": false,
  "createdAt": "2023-01-01T00:00:00Z",
  "updatedAt": "2023-01-01T00:00:00Z"
}
```

### 3. Get Specific Wishlist

**GET** `/api/wishlist/[id]`

Returns a specific wishlist by ID. Customer must own the wishlist or it must be public.

**Query Parameters:**
- `includeItems` (boolean, default: true) - Whether to include wishlist items

### 4. Update Wishlist

**PUT** `/api/wishlist/[id]`

Updates a wishlist. Customer must own the wishlist.

**Request Body:**
```json
{
  "name": "Updated Wishlist Name",
  "isPublic": true
}
```

### 5. Delete Wishlist

**DELETE** `/api/wishlist/[id]`

Deletes a wishlist. Customer must own the wishlist. Cannot delete the only remaining wishlist if it's the default.

### 6. Add Item to Wishlist

**POST** `/api/wishlist/[id]/items`

Adds an item to a specific wishlist.

**Request Body:**
```json
{
  "productId": "uuid",
  "size": "M",
  "color": "Red"
}
```

### 7. Remove Item from Wishlist

**DELETE** `/api/wishlist/[id]/items`

Removes an item from a specific wishlist.

**Request Body:**
```json
{
  "productId": "uuid",
  "size": "M",
  "color": "Red"
}
```

### 8. Get Default Wishlist

**GET** `/api/wishlist/default`

Returns the customer's default wishlist. Creates one if none exists.

**Query Parameters:**
- `includeItems` (boolean, default: true) - Whether to include wishlist items

### 9. Add Item to Default Wishlist

**POST** `/api/wishlist/default/items`

Adds an item to the customer's default wishlist.

**Request Body:**
```json
{
  "productId": "uuid",
  "size": "M",
  "color": "Red"
}
```

### 10. Remove Item from Default Wishlist

**DELETE** `/api/wishlist/default/items`

Removes an item from the customer's default wishlist.

### 11. Move Item Between Wishlists

**POST** `/api/wishlist/move-item`

Moves an item from one wishlist to another.

**Request Body:**
```json
{
  "fromWishlistId": "uuid",
  "toWishlistId": "uuid",
  "productId": "uuid",
  "size": "M",
  "color": "Red"
}
```

### 12. Get Public Wishlists

**GET** `/api/wishlist/public`

Returns public wishlists (no authentication required).

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 20) - Items per page

### 13. Search Wishlist Items

**GET** `/api/wishlist/search`

Searches items in the customer's wishlists.

**Query Parameters:**
- `q` (string, required) - Search query

### 14. Get Wishlist Item Count

**GET** `/api/wishlist/[id]/count`

Returns the number of items in a wishlist.

**Response:**
```json
{
  "count": 5
}
```

### 15. Clear All Items from Wishlist

**DELETE** `/api/wishlist/[id]/clear`

Removes all items from a wishlist.

### 16. Get Shareable Link

**GET** `/api/wishlist/[id]/share`

Gets a shareable link for a public wishlist.

**Response:**
```json
{
  "shareUrl": "https://example.com/wishlist/shared/uuid",
  "wishlistId": "uuid",
  "wishlistName": "My Wishlist",
  "isPublic": true
}
```

### 17. Toggle Wishlist Public Status

**POST** `/api/wishlist/[id]/share`

Toggles the public status of a wishlist for sharing.

**Request Body:**
```json
{
  "isPublic": true
}
```

### 18. Sync Wishlist Items

**POST** `/api/wishlist/sync`

Synchronizes wishlist items for authenticated users (useful for merging guest cart items).

**Request Body:**
```json
{
  "items": [
    {
      "productId": "uuid",
      "size": "M",
      "color": "Red",
      "addedAt": "2023-01-01T00:00:00Z"
    }
  ]
}
```

**Response:**
```json
{
  "wishlist": { /* updated wishlist */ },
  "syncResults": {
    "added": 2,
    "skipped": 1,
    "errors": []
  },
  "message": "Sync completed: 2 items added, 1 items skipped"
}
```

### 19. Get Sync Status

**GET** `/api/wishlist/sync`

Gets the current sync status and last sync time.

**Response:**
```json
{
  "lastSyncTime": "2023-01-01T00:00:00Z",
  "itemCount": 5,
  "wishlistId": "uuid",
  "canSync": true
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "details": {
    "field": "Specific validation error"
  }
}
```

Common HTTP status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (access denied)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (item already exists)
- `500` - Internal Server Error

## Rate Limiting

All endpoints are rate-limited to 100 requests per minute per IP address.

## Usage Examples

### JavaScript/TypeScript

```javascript
// Add item to default wishlist
const response = await fetch('/api/wishlist/default/items', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    productId: 'product-uuid',
    size: 'M',
    color: 'Red'
  })
});

const result = await response.json();
if (response.ok) {
  console.log('Item added to wishlist:', result);
} else {
  console.error('Error:', result.error);
}
```

### React Hook Example

```javascript
import { useState, useEffect } from 'react';

function useWishlist() {
  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlists();
  }, []);

  const fetchWishlists = async () => {
    try {
      const response = await fetch('/api/wishlist');
      const data = await response.json();
      setWishlists(data.wishlists);
    } catch (error) {
      console.error('Error fetching wishlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (productId, size, color) => {
    try {
      const response = await fetch('/api/wishlist/default/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, size, color })
      });
      
      if (response.ok) {
        fetchWishlists(); // Refresh wishlists
        return true;
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
    }
    return false;
  };

  return { wishlists, loading, addToWishlist, refetch: fetchWishlists };
}
```

## Security Considerations

1. **Authentication**: All endpoints (except public) require valid authentication
2. **Authorization**: Users can only access their own wishlists (unless public)
3. **Input Validation**: All inputs are validated and sanitized using Zod schemas
4. **Rate Limiting**: Prevents abuse with configurable rate limits
5. **XSS Prevention**: All string inputs are sanitized to prevent XSS attacks
6. **SQL Injection**: Prisma ORM prevents SQL injection attacks

## Performance Features

1. **Caching**: Responses can be cached for better performance
2. **Pagination**: Large result sets are paginated
3. **Selective Loading**: Option to include/exclude items for faster responses
4. **Database Optimization**: Efficient queries with proper indexing
5. **Transaction Support**: Atomic operations for data consistency