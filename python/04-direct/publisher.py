#  In terminal run:- python publisher.py info "User logged in", python publisher.py warning "Disk 80% full", python publisher.py error "DB connection failed"

import sys
import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange="logs_direct", exchange_type="direct", durable=True)

severity = sys.argv[1] if len(sys.argv) > 1 else "info"
message = " ".join(sys.argv[2:]) or "Something happened"

channel.basic_publish(
    exchange="logs_direct",
    routing_key=severity,
    body=message,
    properties=pika.BasicProperties(delivery_mode=pika.DeliveryMode.Persistent),
)
print(f"Published [{severity}]:", message)

connection.close()