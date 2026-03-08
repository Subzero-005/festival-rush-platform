# 📚 Festival Rush - API Reference

Base URL: `http://localhost:5000/api`

All authenticated endpoints require the `Authorization: Bearer <token>` header.

---

## Authentication (`/api/auth`)

### POST /api/auth/register
Register a new user account.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "phone": "+1 234 567 8900"
}
```

**Response 201:**
```json
{
  "message": "User registered successfully.",
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": "uuid", "name": "John Doe", "email": "john@example.com", "role": "user" }
}
```

---

### POST /api/auth/login
Login with email and password.

**Body:**
```json
{ "email": "john@example.com", "password": "securepass123" }
```

**Response 200:**
```json
{
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": "uuid", "name": "John Doe", "email": "john@example.com", "role": "user" }
}
```

---

### POST /api/auth/logout 🔒
Logout current user (JWT is stateless).

**Response 200:** `{ "message": "Logged out successfully." }`

---

### GET /api/auth/profile 🔒
Get current user profile.

**Response 200:**
```json
{ "user": { "id": "uuid", "name": "John Doe", "email": "...", "phone": "...", "role": "user" } }
```

---

### PUT /api/auth/profile 🔒
Update user profile.

**Body:** `{ "name": "New Name", "phone": "+1 999 888 7777" }`

---

## Products (`/api/products`)

### GET /api/products
Get paginated product listing with optional filters.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 12) |
| category | string | Filter by category |
| search | string | Full-text search |
| minPrice | number | Minimum price filter |
| maxPrice | number | Maximum price filter |
| sort | string | `newest`, `price-asc`, `price-desc`, `rating` |

**Response 200:**
```json
{
  "products": [...],
  "pagination": { "total": 50, "page": 1, "pages": 5, "limit": 12 }
}
```

---

### GET /api/products/featured
Get featured products (max 8).

**Response 200:** `[...products]`

---

### GET /api/products/:id
Get single product by MongoDB ObjectId.

**Response 200:** `{ ...productObject }`

---

### POST /api/products 🔒👑
Create new product (admin only).

**Body:** Full product object (see Product schema)

---

### PUT /api/products/:id 🔒👑
Update product (admin only).

---

### DELETE /api/products/:id 🔒👑
Soft-delete product (admin only).

---

## Cart (`/api/cart`)

All cart endpoints require authentication 🔒.

### GET /api/cart
Get current user's cart.

**Response 200:**
```json
{
  "items": [{ "id": "uuid", "productId": "...", "productName": "...", "productPrice": 29.99, "quantity": 2 }],
  "total": "59.98",
  "count": 1
}
```

---

### POST /api/cart
Add item to cart or increase quantity.

**Body:**
```json
{ "productId": "mongodb-object-id", "quantity": 1 }
```

---

### PUT /api/cart/:itemId
Update cart item quantity.

**Body:** `{ "quantity": 3 }`

---

### DELETE /api/cart/:itemId
Remove specific item from cart.

---

### DELETE /api/cart/clear
Clear entire cart.

---

## Orders (`/api/orders`)

All order endpoints require authentication 🔒.

### POST /api/orders
Create order from current cart.

**Body:**
```json
{
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "+1 234 567 8900",
    "addressLine1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "US"
  },
  "paymentMethod": "card",
  "notes": "Leave at door"
}
```

**Response 201:**
```json
{ "message": "Order placed successfully.", "orderId": "uuid", "totalAmount": "299.99" }
```

---

### GET /api/orders
Get current user's orders (paginated).

**Query:** `page`, `limit`

---

### GET /api/orders/:id
Get single order with items.

---

### GET /api/orders/:id/track
Track order status with progress.

**Response 200:**
```json
{
  "orderId": "uuid",
  "status": "shipped",
  "progress": {
    "current": "shipped",
    "steps": [
      { "step": "placed", "completed": true },
      { "step": "packed", "completed": true },
      { "step": "shipped", "completed": true },
      { "step": "delivered", "completed": false }
    ]
  }
}
```

---

### PATCH /api/orders/:id/status 🔒👑
Update order status (admin only).

**Body:** `{ "status": "packed" }`

Valid statuses: `placed`, `packed`, `shipped`, `delivered`, `cancelled`

---

## Payments (`/api/payments`)

### POST /api/payments/create-intent 🔒
Create Stripe payment intent.

**Body:** `{ "orderId": "uuid" }`

**Response 200:**
```json
{ "clientSecret": "pi_..._secret_...", "paymentIntentId": "pi_..." }
```

---

### POST /api/payments/confirm 🔒
Confirm payment after Stripe success.

**Body:** `{ "orderId": "uuid", "paymentIntentId": "pi_..." }`

---

### POST /api/payments/webhook
Stripe webhook endpoint (no auth required, Stripe signature verified).

---

## Admin (`/api/admin`)

All admin endpoints require authentication + admin role 🔒👑.

### GET /api/admin/dashboard
Get dashboard statistics.

**Response 200:**
```json
{
  "stats": {
    "totalUsers": 150,
    "totalOrders": 342,
    "totalProducts": 50,
    "totalRevenue": "45678.90"
  },
  "recentOrders": [...],
  "ordersByStatus": [...]
}
```

---

### GET /api/admin/users
Get all users (paginated).

---

### GET /api/admin/orders
Get all orders (paginated, filterable by status).

---

### PATCH /api/admin/products/:id/stock
Update product stock level.

**Body:** `{ "stock": 100 }`

---

### GET /api/admin/analytics
Get sales analytics.

**Query:** `days` (default: 30)

**Response 200:**
```json
{ "analytics": [{ "date": "2024-01-15", "orders": 12, "revenue": "1234.56" }], "period": "30 days" }
```

---

## Health Check

### GET /health
Server health check endpoint.

**Response 200:**
```json
{ "status": "ok", "timestamp": "2024-01-15T10:00:00.000Z", "uptime": 3600.5 }
```

---

## Error Responses

All error responses follow the format:
```json
{ "message": "Description of the error." }
```

| Status | Meaning |
|--------|---------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

🔒 = Requires authentication (JWT Bearer token)
👑 = Requires admin role
