# 🛍️ Festival Rush - Scalable Online Shopping Platform

> A production-ready DevOps project featuring microservices architecture with Docker, Kubernetes, CI/CD, Redis caching, and load balancing for handling extreme traffic during festival seasons.

## 🏗️ Architecture

```
Users (Web/Mobile App)
        │
    Frontend (React + Nginx)
        │                    \
   Load Balancer (Nginx)      CDN (Static Content)
        │
   Backend API (Node.js + Express.js)
        │
   ┌────┼──────────┬──────────────┬─────────────┐
   │    │          │              │             │
Auth  Order Mgmt  Payment     Cache Layer   Database
      Service    Service     (Redis)     (MySQL + MongoDB)
              │        │
        ┌─────┤     Payment Gateway
        │     │     (Stripe)
   Msg Queue  Inventory DB
   (RabbitMQ)
        │
  Email/SMS Service (Nodemailer)
```

## 🚀 Quick Start

```bash
# 1. Clone and setup
git clone https://github.com/your-username/festival-rush-platform.git
cd festival-rush-platform
bash scripts/setup.sh

# 2. Configure environment
cp .env.example .env
# Edit .env with your values

# 3. Start all services
make dev

# 4. Seed database
make seed

# 5. Access the platform
# Frontend:    http://localhost:3000
# Backend API: http://localhost:5000
# RabbitMQ UI: http://localhost:15672
```

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js 18, Express.js |
| SQL Database | MySQL 8.0 + Sequelize ORM |
| NoSQL Database | MongoDB 6.0 + Mongoose |
| Cache | Redis 7 (ioredis) |
| Message Queue | RabbitMQ 3 (amqplib) |
| Payment | Stripe |
| Email | Nodemailer |
| Auth | JWT + bcryptjs |
| Logging | Winston |
| Containers | Docker, Docker Compose |
| Orchestration | Kubernetes |
| Load Balancer | Nginx |
| CI/CD | GitHub Actions, Jenkins |

## 🗂️ Project Structure

```
festival-rush-platform/
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Navbar, ProductCard, CartItem, Footer
│   │   ├── pages/          # Home, Login, Register, Products, Cart...
│   │   └── services/       # API service layer (axios)
│   └── Dockerfile
├── backend/                # Node.js + Express API
│   ├── src/
│   │   ├── config/         # DB, Redis, RabbitMQ connections
│   │   ├── models/         # User, Product, Order, Cart models
│   │   ├── controllers/    # Auth, Product, Cart, Order, Payment, Admin
│   │   ├── middleware/     # JWT auth, rate limiter, error handler
│   │   ├── routes/         # All API routes
│   │   ├── services/       # Cache, queue, email, payment services
│   │   └── utils/          # Logger (Winston)
│   └── Dockerfile
├── nginx/                  # Load balancer configuration
├── k8s/                    # Kubernetes manifests
│   ├── namespace.yaml
│   ├── *-deployment.yaml   # All service deployments
│   ├── hpa.yaml            # Horizontal Pod Autoscaler (2-10 pods)
│   └── ingress.yaml
├── .github/workflows/      # GitHub Actions CI/CD
├── jenkins/Jenkinsfile     # Jenkins pipeline
├── scripts/                # Setup, seed, and load testing scripts
├── docs/                   # Architecture, API reference, deployment guide
├── docker-compose.yml      # 7-service local development setup
├── Makefile                # Common commands
└── .env.example            # Environment variables template
```

## 🛒 System Flow

1. **User Registration/Login** → JWT token issued
2. **Product Browsing** → Redis-cached catalog
3. **Add to Cart** → Real-time stock verification
4. **Checkout** → Address + payment method selection
5. **Payment** → Stripe integration with webhooks
6. **Order Confirmation** → DB stored, inventory updated, email queued via RabbitMQ
7. **Order Tracking** → Placed → Packed → Shipped → Delivered
8. **Admin Dashboard** → Stats, inventory, analytics

## 📡 API Reference

See [docs/api-reference.md](docs/api-reference.md) for complete API documentation.

**Key Endpoints:**
```
POST /api/auth/register    # Register
POST /api/auth/login       # Login
GET  /api/products         # Browse products (with filters)
POST /api/cart             # Add to cart
POST /api/orders           # Place order
GET  /api/orders/:id/track # Track order
GET  /api/admin/dashboard  # Admin stats
```

## ☸️ Kubernetes Deployment

```bash
# Deploy to Kubernetes
make deploy

# Check status
make deploy-status

# Scale manually
kubectl scale deployment backend --replicas=5 -n festival-rush
```

The HPA automatically scales backend from **2 to 10 pods** when CPU > 70%.

## 📖 Documentation

- [Architecture](docs/architecture.md)
- [API Reference](docs/api-reference.md)
- [Deployment Guide](docs/deployment-guide.md)

## 🔧 Available Commands

```bash
make setup       # Install dependencies, create .env
make dev         # Start Docker Compose services
make build       # Build Docker images
make test        # Run tests
make seed        # Seed database with sample data
make load-test   # Basic load testing
make deploy      # Deploy to Kubernetes
make stop        # Stop services
make clean       # Stop + remove volumes
```