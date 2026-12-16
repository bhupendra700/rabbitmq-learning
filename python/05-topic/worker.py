# Terminal 1: sirf order.<ek word> e.g:- python worker.py order "order.*"
# Terminal 2: kuch bhi .failed e.g:- python worker.py alert "*.failed"
# Terminal 3: sab kuch e.g:- python worker.py audit "#"

import sys
import pika

# usage: python worker.py <name> <pattern1> <pattern2> ...
if len(sys.argv) < 3:
    print('Usage: python worker.py <name> <pattern1> [pattern2...]')
    print('Example: python worker.py alert "*.failed"')
    sys.exit(1)

name = sys.argv[1]
patterns = sys.argv[2:]
queue = f"{name}_queue"

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange="events_topic", exchange_type="topic", durable=True)
channel.queue_declare(queue=queue, durable=True)

for pattern in patterns:
    channel.queue_bind(exchange="events_topic", queue=queue, routing_key=pattern)


def callback(ch, method, properties, body):
    print(f"[{name}] {method.routing_key}:", body.decode())
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_consume(queue=queue, on_message_callback=callback)
print(f"[{name}] listening for: {', '.join(patterns)} (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()