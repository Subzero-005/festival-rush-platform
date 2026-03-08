# 🚀 Festival Rush - Deployment Guide

## Prerequisites

- Docker & Docker Compose 2.x
- Node.js 18+
- kubectl (for Kubernetes deployment)
- A Kubernetes cluster (minikube, EKS, GKE, AKS)

---

## Option 1: Docker Compose (Local/Development)

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-username/festival-rush-platform.git
cd festival-rush-platform

# 2. Run setup script
bash scripts/setup.sh

# 3. Edit environment variables
nano .env   # or vim .env

# 4. Start all services
make dev

# 5. Seed the database
make seed

# 6. Verify services
docker-compose ps
```

### Services After Startup

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React application |
| Backend API | http://localhost:5000 | Express REST API |
| Nginx | http://localhost:80 | Load balancer |
| RabbitMQ UI | http://localhost:15672 | guest/guest |
| MySQL | localhost:3306 | Database |
| MongoDB | localhost:27017 | Database |
| Redis | localhost:6379 | Cache |

### Docker Compose Commands

```bash
make dev          # Start services (detached)
make dev-logs     # Follow logs from all services
make stop         # Stop all services
make clean        # Stop + remove volumes (DESTRUCTIVE)
make build        # Rebuild Docker images
make test         # Run tests
```

---

## Option 2: Kubernetes (Production)

### Step 1: Build and Push Docker Images

```bash
# Login to Docker Hub
docker login -u YOUR_DOCKERHUB_USERNAME

# Build and push backend
docker build -t YOUR_DOCKERHUB_USERNAME/festival-rush-backend:v1.0.0 ./backend
docker push YOUR_DOCKERHUB_USERNAME/festival-rush-backend:v1.0.0

# Build and push frontend
docker build -t YOUR_DOCKERHUB_USERNAME/festival-rush-frontend:v1.0.0 ./frontend
docker push YOUR_DOCKERHUB_USERNAME/festival-rush-frontend:v1.0.0

# Build and push nginx
docker build -t YOUR_DOCKERHUB_USERNAME/festival-rush-nginx:v1.0.0 ./nginx
docker push YOUR_DOCKERHUB_USERNAME/festival-rush-nginx:v1.0.0
```

### Step 2: Update Kubernetes Manifests

Replace `your-dockerhub-username` in the manifest files:

```bash
# Update image references
sed -i 's/your-dockerhub-username/YOUR_DOCKERHUB_USERNAME/g' k8s/*.yaml
```

### Step 3: Create Secrets

```bash
# Encode your secret values
echo -n "your-jwt-secret" | base64
echo -n "your-db-password" | base64

# Edit k8s/secrets.yaml with your encoded values
nano k8s/secrets.yaml
```

### Step 4: Deploy to Kubernetes

```bash
# Deploy all resources
make deploy

# Or manually
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/mysql-deployment.yaml
kubectl apply -f k8s/mongodb-deployment.yaml
kubectl apply -f k8s/redis-deployment.yaml
kubectl apply -f k8s/rabbitmq-deployment.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/nginx-deployment.yaml
kubectl apply -f k8s/hpa.yaml
kubectl apply -f k8s/ingress.yaml
```

### Step 5: Verify Deployment

```bash
# Check all resources
kubectl get all -n festival-rush

# Check pod logs
kubectl logs -f deployment/backend -n festival-rush

# Check HPA
kubectl get hpa -n festival-rush

# Get load balancer external IP
kubectl get svc nginx-service -n festival-rush
```

---

## CI/CD Setup

### GitHub Actions

1. Go to your GitHub repository → Settings → Secrets and Variables → Actions
2. Add the following secrets:
   - `DOCKER_HUB_USERNAME` - Your Docker Hub username
   - `DOCKER_HUB_TOKEN` - Docker Hub access token
   - `KUBECONFIG` - Base64-encoded kubeconfig file

```bash
# Encode kubeconfig
cat ~/.kube/config | base64 -w 0
```

3. Push to `main` branch to trigger the pipeline.

### Jenkins Setup

1. Install Jenkins with required plugins (Docker Pipeline, Kubernetes, Git)
2. Create credentials:
   - `dockerhub-credentials` - Docker Hub username/password
   - `kubeconfig` - Kubeconfig file credential
3. Create Pipeline job pointing to `jenkins/Jenkinsfile`

---

## Environment Variables Reference

See `.env.example` for a complete list of all environment variables.

### Critical Variables (Must Set)
- `JWT_SECRET` - Strong random string (use: `openssl rand -base64 32`)
- `MYSQL_PASSWORD` - Database password
- `STRIPE_SECRET_KEY` - From Stripe Dashboard → API Keys
- `STRIPE_WEBHOOK_SECRET` - From Stripe Dashboard → Webhooks

### Optional Variables
- `EMAIL_USER` / `EMAIL_PASS` - For order confirmation emails
- `REDIS_PASSWORD` - If Redis has auth enabled

---

## Scaling During Festival Rush

### Horizontal Scaling with HPA

The backend is configured with HPA:
- **Min replicas**: 2
- **Max replicas**: 10
- **Scale up when**: CPU > 70% or Memory > 80%

```bash
# Monitor HPA in real-time
kubectl get hpa backend-hpa -n festival-rush -w

# Manually scale if needed
kubectl scale deployment backend --replicas=5 -n festival-rush
```

### Performance Tuning

1. **Redis cache**: Increase TTL for stable product data
2. **Database connection pool**: Increase `pool.max` in database.js
3. **Nginx workers**: Increase `worker_connections` for high traffic
4. **Rate limits**: Adjust in `rateLimiter.js` and `nginx.conf`

---

## Health Monitoring

```bash
# Check API health
curl http://your-domain.com/health

# Check pod health
kubectl describe pod <pod-name> -n festival-rush

# View recent logs
kubectl logs --since=1h deployment/backend -n festival-rush
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| DB connection failed | Check MySQL/MongoDB container health, verify credentials |
| Redis connection errors | Redis errors are non-fatal; check `REDIS_HOST` env var |
| RabbitMQ not connecting | Check `RABBITMQ_URL`, server starts without queue |
| Payment webhook fails | Verify `STRIPE_WEBHOOK_SECRET`, check Stripe dashboard |
| Frontend can't reach API | Check `REACT_APP_API_URL` and CORS settings |
