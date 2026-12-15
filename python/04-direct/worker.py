# In terminal run:- python worker.py alert error , python worker.py file info warning error

import sys
import pika

# usage: python worker.py <name> <key1> <key2> ...
if len(sys.argv) < 3:
    print("Usage: python worker.py <name> <key1> [key2...]")
    print("Example: python worker.py file info warning error")
    sys.exit(1)

name = sys.argv[1]
keys = sys.argv[2:]
queue = f"{name}_queue"

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

for key in keys:
    channel.queue_bind(exchange="logs_direct", queue=queue, routing_key=key)

def callback(ch, method, properties, body):
    print(f"[{name}] {method.routing_key}:", body.decode())
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_consume(queue=queue, on_message_callback=callback)
print(f"[{name}] listening for: {', '.join(keys)} (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()