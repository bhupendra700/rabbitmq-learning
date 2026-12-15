# To run in terminal:- python worker.py email , python worker.py sms, python worker.py analytics

import sys
import pika

if len(sys.argv) < 2:
    print("Usage: python worker.py <email|sms|analytics>")
    sys.exit(1)

name = sys.argv[1]
queue = f"{name}_queue"

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange="order_events", exchange_type="fanout", durable=True)
channel.queue_declare(queue=queue, durable=True)
channel.queue_bind(exchange="order_events", queue=queue)


def callback(ch, method, properties, body):
    print(f"[{name}] Received:", body.decode())
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_consume(queue=queue, on_message_callback=callback)
print(f"[{name}] waiting on {queue}... (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()