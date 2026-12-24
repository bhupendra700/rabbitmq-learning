# Usage: python send.py "normal job"   ya   python send.py "fail this job"

import sys
import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.queue_declare(queue="jobs_queue", durable=True)

# usage: python send.py "normal job"   ya   python send.py "fail this job"
message = " ".join(sys.argv[1:]) or "normal job"

channel.basic_publish(
    exchange="",
    routing_key="jobs_queue",
    body=message,
    properties=pika.BasicProperties(delivery_mode=pika.DeliveryMode.Persistent),
)

print("Sent:", message)

connection.close()