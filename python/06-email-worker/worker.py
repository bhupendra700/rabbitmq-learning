# run:- python worker.py

# check in terminal:- Invoke-RestMethod -Method Post -Uri http://localhost:3000/orders -ContentType "application/json" -Body '{"email":"a@b.com","item":"Pen","amount":50}'

import json
import time
import pika

EXCHANGE = "shop_events"
QUEUE = "email_queue"

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange=EXCHANGE, exchange_type="topic", durable=True)
channel.queue_declare(queue=QUEUE, durable=True)
channel.queue_bind(exchange=EXCHANGE, queue=QUEUE, routing_key="order.created")


def callback(ch, method, properties, body):
    order = json.loads(body)  # bytes -> Python dict
    print(f"Sending email to {order['email']} for order #{order['orderId']} ({order['item']})...")
    time.sleep(3)  # fake slow kaam
    print("Email sent")
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_qos(prefetch_count=1)
channel.basic_consume(queue=QUEUE, on_message_callback=callback)

print("Email worker waiting for orders... (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()