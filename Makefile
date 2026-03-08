.DEFAULT_GOAL := help

.PHONY: help setup dev build test deploy clean logs stop

help: ## Show this help message
	@echo "Festival Rush Platform - Available Commands"
	@echo "============================================"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Initial project setup (install dependencies, create .env)
	@echo "Setting up Festival Rush Platform..."
	@[ -f .env ] || cp .env.example .env && echo "Created .env from .env.example"
	@cd backend && npm install
	@cd frontend && npm install
	@echo "Setup complete! Edit .env with your configuration."

dev: ## Start development environment with Docker Compose
	@echo "Starting development environment..."
	docker-compose up -d
	@echo "Services started:"
	@echo "  Frontend:  http://localhost:3000"
	@echo "  Backend:   http://localhost:5000"
	@echo "  Nginx:     http://localhost:80"
	@echo "  RabbitMQ:  http://localhost:15672 (guest/guest)"

dev-logs: ## Show logs from all services
	docker-compose logs -f

build: ## Build all Docker images
	@echo "Building Docker images..."
	docker-compose build --no-cache

test: ## Run tests for backend and frontend
	@echo "Running backend tests..."
	@cd backend && npm test
	@echo "Running frontend tests..."
	@cd frontend && npm test -- --watchAll=false

lint: ## Run linters for backend and frontend
	@echo "Linting backend..."
	@cd backend && npm run lint
	@echo "Linting frontend..."
	@cd frontend && npm run lint

seed: ## Seed the database with sample data
	@echo "Seeding database..."
	docker-compose exec backend node /app/scripts/seed-db.js

load-test: ## Run load tests against the platform
	@echo "Running load tests..."
	bash scripts/load-test.sh

deploy: ## Deploy to Kubernetes
	@echo "Deploying to Kubernetes..."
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
	@echo "Deployment complete!"

deploy-status: ## Check Kubernetes deployment status
	kubectl get all -n festival-rush

stop: ## Stop all Docker Compose services
	docker-compose down

clean: ## Stop services and remove volumes
	@echo "Cleaning up..."
	docker-compose down -v --remove-orphans
	@echo "Cleanup complete."

logs: ## Show backend logs
	docker-compose logs -f backend

ps: ## Show running containers
	docker-compose ps
