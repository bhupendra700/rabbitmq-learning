# To run in terminal:- python publisher.py "Order #201 placed"

import sys
import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange="order_events" , exchange_type="fanout" , durable=True)

message = " ".join(sys.argv[1:]) or "Order #101 placed"

channel.basic_publish(
    exchange="order_events",
    routing_key="",
    body=message,
    properties=pika.BasicProperties(delivery_mode=pika.DeliveryMode.Persistent),
)

print("Published:", message)

connection.close()