.DEFAULT_GOAL := help

help: ## Show all Makefile targets
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

fe-deps:
	cd frontend && pnpm install
fe-run: ## Start Frontend
	cd frontend && pnpm start
fe-build: ## Productionize Frontend
	cd frontend && pnpm build
fe-d-build: ## Build frontend Docker image
	cd frontend && docker build . -t yourdockerhub/college-consulting-platform-frontend:latest
fe-d-run: 
	docker run -it -p 3000:3000 -v `pwd`/frontend:/app yourdockerhub/college-consulting-platform-frontend:latest

be-build: ## Compile backend
	cd backend && cargo build
be-run: ## Compile backend and run
	cd backend && cargo run
be-watch: ## Run backend and rerun on change
	cd backend && cargo watch -x run
be-d-build: ## Build backend Docker image
	cd backend && docker build . -t yourdockerhub/college-consulting-platform-backend:latest
be-d-run: be-d-build ## Run backend Docker image
	docker run -t -p 8000:8000 yourdockerhub/college-consulting-platform-backend:latest

dev: ## Run all services together (fe, be)
	docker-compose up
dev-build:
	docker-compose up --build
prod-compose: ## Build and run production compose
	docker-compose -f docker-compose.prod.yaml build
prod-compose-run: ## Run production compose
	docker-compose -f docker-compose.prod.yaml up -d
prod-push:    ## Push production compose ## docker-compose -f docker-compose.prod.yaml push
	docker push yourdockerhub/college-consulting-platform-backend-prod:latest && docker push yourdockerhub/college-consulting-platform-frontend-prod:latest
stage-compose: ## Build and run production compose
	docker-compose -f docker-compose.stage.yaml build
stage-compose-run: ## Run production compose
	docker-compose -f docker-compose.stage.yaml up -d
stage-push:    ## Push production compose ## docker-compose -f docker-compose.stage.yaml push
	docker push yourdockerhub/college-consulting-platform-backend-prod:stage && docker push yourdockerhub/college-consulting-platform-frontend-prod:stage
