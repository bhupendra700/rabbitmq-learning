import sys
import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

message = " ".join(sys.argv[1:]) or "normal job"

channel.basic_publish(
    exchange="",
    routing_key="tasks_queue",
    body=message,
    properties=pika.BasicProperties(delivery_mode=pika.DeliveryMode.Persistent),
)
print("Sent:", message)

connection.close()