# Terminal 4: publisher 
# python publisher.py order.created "Order #1"
# python publisher.py order.cancelled "Order #2"
# python publisher.py payment.failed "Card declined"
# python publisher.py order.item.added "Pen added"
# python publisher.py payment.card.failed "Visa declined"

import sys
import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange="events_topic", exchange_type="topic", durable=True)

# usage: python publisher.py order.created "Order #1"
key = sys.argv[1] if len(sys.argv) > 1 else "order.created"
message = " ".join(sys.argv[2:]) or "Something happened"

channel.basic_publish(
    exchange="events_topic",
    routing_key=key,
    body=message,
    properties=pika.BasicProperties(delivery_mode=pika.DeliveryMode.Persistent),
)
print(f"Published [{key}]:", message)

connection.close()