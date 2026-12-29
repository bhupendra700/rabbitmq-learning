# RabbitMQ Learning

A hands-on learning repository for RabbitMQ, with practical examples in both Node.js (Express) and Python (FastAPI).

## Tech Stack

- RabbitMQ (via Docker)
- Node.js, Express, amqplib
- Python, FastAPI, pika / aio-pika

## Roadmap

- [X] Stage 1: Fundamentals (queues, exchanges, producers, consumers)
- [X] Stage 2: Setup (Docker and Management UI)
- [X] Stage 3: Hello World (Node.js and Python)
- [X] Stage 4: Core patterns (work queues, acknowledgements, exchange types, pub/sub)
- [X] Stage 5: Framework integration (Express and FastAPI)
- [X] Stage 6: Production concerns (retries, dead letter queues, reconnection)

## Getting Started

### Prerequisites

- Docker
- Node.js (v18 or later)
- Python (3.10 or later)

### Run RabbitMQ

```bash
docker compose up -d
```

Management UI: http://localhost:15672 (username: `guest`, password: `guest`)

## Project Structure

rabbitmq-learning/
├── docker-compose.yml
├── nodejs/
│   ├── 01-hello-world
│   ├── 02-work-queues
│   ├── 03-pub-sub
│   ├── 04-direct
│   ├── 05-topic
│   ├── 06-express-api
│   ├── 07-sms-worker
│   ├── 08-error-handling
│   ├── 09-dlq
│   ├── 10-retry
│   └── 11-reliability
└── python/
    └── (same numbering; 06-email-worker, 07-fastapi-api)