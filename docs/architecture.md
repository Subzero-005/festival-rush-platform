# 🏗️ Festival Rush - Architecture Documentation

## System Architecture Overview

```
                    ┌─────────────────────────────────────────┐
                    │         Users (Web/Mobile)               │
                    └──────────────┬──────────────────────────┘
                                   │ HTTP/HTTPS
                    ┌──────────────▼──────────────────────────┐
                    │     CDN (Static Assets & Images)         │
                    └──────────────┬──────────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────────┐
                    │     Load Balancer (Nginx)                │
                    │  - Rate limiting (30 req/s per IP)       │
                    │  - Gzip compression                      │
                    │  - SSL termination                       │
                    │  - Static file caching                   │
                    └──────┬───────────────────────┬──────────┘
                           │                       │
              ┌────────────▼────────┐  ┌───────────▼─────────┐
              │  Frontend           │  │  Backend API         │
              │  (React + Nginx)    │  │  (Node.js + Express) │
              │  Port: 3000         │  │  Port: 5000          │
              └─────────────────────┘  └─────┬────────────────┘
                                             │
          ┌──────────────────────────────────┼─────────────────────┐
          │                  │               │              │       │
┌─────────▼───────┐ ┌───────▼──────┐ ┌─────▼─────┐ ┌────▼────┐ ┌─▼────┐
│  Auth Service   │ │Order Service │ │ Payment   │ │  Cache  │ │  DB  │
│  JWT + bcrypt   │ │ + OrderItems │ │ (Stripe)  │ │ (Redis) │ │Layer │
└─────────────────┘ └───────┬──────┘ └───────────┘ └─────────┘ └──┬───┘
                             │                                       │
                    ┌────────▼────────┐                   ┌────────▼──────┐
                    │ Message Queue   │                   │ MySQL (Users, │
                    │ (RabbitMQ)      │                   │  Orders, Cart)│
                    └────────┬────────┘                   ├───────────────┤
                             │                            │ MongoDB       │
                    ┌────────▼────────┐                   │ (Products)    │
                    │ Email/SMS       │                   └───────────────┘
                    │ (Nodemailer)    │
                    └─────────────────┘
```

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18, React Router v6 | Single Page Application |
| **HTTP Client** | Axios | API communication |
| **Backend** | Node.js 18, Express.js | REST API server |
| **Auth** | JWT, bcryptjs | Authentication & authorization |
| **SQL DB** | MySQL 8.0, Sequelize ORM | Users, orders, cart |
| **NoSQL DB** | MongoDB 6.0, Mongoose | Products catalog |
| **Cache** | Redis 7 (ioredis) | Product caching, session store |
| **Queue** | RabbitMQ 3, amqplib | Async order/email processing |
| **Payment** | Stripe | Secure payment processing |
| **Email** | Nodemailer | Order confirmations |
| **Logging** | Winston | Structured logging |
| **Container** | Docker, Docker Compose | Development environment |
| **Orchestration** | Kubernetes | Production deployment |
| **Load Balancer** | Nginx | Traffic distribution |
| **CI/CD** | GitHub Actions, Jenkins | Automated pipelines |

## Database Design

### MySQL (Relational Data)

**Users Table**
```sql
users: id (UUID), name, email, password, phone, role, isActive, createdAt, updatedAt
```

**Orders Table**
```sql
orders: id (UUID), userId, totalAmount, status, shippingAddress (JSON), 
        paymentId, paymentStatus, paymentMethod, notes, createdAt, updatedAt
```

**OrderItems Table**
```sql
order_items: id (UUID), orderId, productId (MongoDB ref), productName, quantity, price
```

**Carts Table**
```sql
carts: id (UUID), userId, productId (MongoDB ref), productName, productPrice, 
       quantity, createdAt, updatedAt
```

### MongoDB (Document Store)

**Products Collection**
```json
{
  "_id": "ObjectId",
  "name": "string",
  "description": "string",
  "price": "number",
  "discountPrice": "number",
  "category": "enum",
  "images": [{ "url": "string", "alt": "string" }],
  "stock": "number",
  "ratings": { "average": "number", "count": "number" },
  "reviews": [{ "userId", "userName", "rating", "comment", "createdAt" }],
  "brand": "string",
  "tags": ["string"],
  "isActive": "boolean",
  "isFeatured": "boolean"
}
```

## API Architecture

The backend follows REST principles with:
- **Route namespacing**: `/api/{resource}`
- **JWT authentication** on protected routes
- **Role-based access control** (user vs admin)
- **Rate limiting** per endpoint type
- **Request validation** with express-validator
- **Global error handling** middleware

## Caching Strategy

| Resource | Cache Key | TTL |
|---------|-----------|-----|
| Product list | `products:{query_hash}` | 1 hour |
| Featured products | `products:featured` | 1 hour |
| Single product | `product:{id}` | 1 hour |
| Cache invalidated | On product create/update/delete | Immediate |

## Message Queue Architecture

**Order Processing Flow:**
1. User places order → Order saved to DB → Cart cleared
2. Order message published to `order_processing` queue
3. Consumer picks up message → Sends confirmation email
4. Email published to `email_notifications` queue
5. Email consumer sends via Nodemailer

**Graceful Degradation:**
- If Redis is unavailable → requests bypass cache
- If RabbitMQ is unavailable → emails skipped, orders still work

## Kubernetes Architecture

```
festival-rush namespace
├── Deployments
│   ├── backend (3 replicas, HPA: 2-10)
│   ├── frontend (2 replicas)
│   ├── nginx (2 replicas)
│   ├── redis (1 replica)
│   └── rabbitmq (1 replica)
├── StatefulSets
│   ├── mysql (1 replica, 10Gi PVC)
│   └── mongodb (1 replica, 10Gi PVC)
├── Services (ClusterIP + LoadBalancer)
├── HorizontalPodAutoscaler (backend: CPU 70%)
├── Ingress (path-based routing)
├── ConfigMap (non-sensitive config)
└── Secret (credentials)
```

## Security Architecture

1. **Authentication**: JWT tokens (7-day expiry)
2. **Password Hashing**: bcrypt with cost factor 12
3. **Rate Limiting**: Per-endpoint limits (auth: 10/15min, API: 100/15min)
4. **Security Headers**: helmet.js (XSS, CSRF, clickjacking protection)
5. **CORS**: Whitelist-based origin control
6. **Input Validation**: express-validator on all inputs
7. **SQL Injection**: Protected by Sequelize ORM
8. **NoSQL Injection**: Protected by Mongoose schema validation
9. **Stripe Webhooks**: Signature verification
10. **Non-root containers**: Docker containers run as non-root user
