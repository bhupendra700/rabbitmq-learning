# Run order (python/11-reliability, venv activate karke):
#   1. python worker.py                           (pehle)
#   2. python publisher.py order.created "Order #1"   -> CONFIRMED
#   3. python publisher.py random.key "Lost"          -> RETURNED

import sys
import pika

key = sys.argv[1] if len(sys.argv) > 1 else "order.created"
message = " ".join(sys.argv[2:]) or "Order #1"

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()
channel.exchange_declare(exchange="reliable_events", exchange_type="topic", durable=True)

channel.confirm_delivery()  # confirms on

try:
    channel.basic_publish(
        exchange="reliable_events",
        routing_key=key,
        body=message,
        properties=pika.BasicProperties(delivery_mode=pika.DeliveryMode.Persistent),
        mandatory=True,
    )
    print("CONFIRMED by broker:", message)
except pika.exceptions.UnroutableError:
    print(f"RETURNED (no queue): [{key}]", message)
except pika.exceptions.NackError:
    print("NACKED by broker:", message)

connection.close()