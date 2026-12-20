# uvicorn main:app --reload --port 8000

# check :- Invoke-RestMethod -Method Post -Uri http://localhost:8000/orders -ContentType "application/json" -Body '{"email":"a@b.com","item":"Pen","amount":50}'


import json
import time
from contextlib import asynccontextmanager
import aio_pika
from fastapi import FastAPI, Request
from pydantic import BaseModel

EXCHANGE = "shop_events"

@asynccontextmanager
async def lifespan(app:FastAPI):
    connection = await aio_pika.connect_robust("amqp://guest:guest@localhost:5672/")
    channel = await connection.channel()
    exchange = await channel.declare_exchange(
        EXCHANGE, aio_pika.ExchangeType.TOPIC, durable=True
    )
    app.state.connection = connection
    app.state.exchange = exchange
    print("RabbitMQ connected")

    yield # server yahan chalta rehta hai

    # shutdown: connection band karo
    await connection.close()
    print("RabbitMQ connection closed")

app = FastAPI(lifespan=lifespan)

class OrderIn(BaseModel):
    email: str
    item: str
    amount: float | None = None

@app.post("/orders", status_code=201)
async def create_order(order:OrderIn, request:Request):
    data = {
        "orderId": int(time.time() * 1000),
        "email": order.email,
        "item": order.item,
        "amount": order.amount,
    }

    # Asli project mai yahan DB mai order save hota

    message = aio_pika.Message(
        body=json.dumps(data).encode(),
        delivery_mode=aio_pika.DeliveryMode.PERSISTENT,
        content_type="application/json",
    ) 

    await request.app.state.exchange.publish(message, routing_key="order.created")

    return {"message": "Order placed" , "orderId": data["orderId"]}
