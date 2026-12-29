# Run: python worker.py  (venv activate karke)
# Test: chalte hue "docker restart rabbitmq", worker khud reconnect hona chahiye.

import time
import pika


def callback(ch, method, properties, body):
    print("Received:", body.decode())
    ch.basic_ack(delivery_tag=method.delivery_tag)


while True:
    try:
        connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
        channel = connection.channel()
        channel.exchange_declare(exchange="reliable_events", exchange_type="topic", durable=True)
        channel.queue_declare(queue="reliable_queue", durable=True)
        channel.queue_bind(exchange="reliable_events", queue="reliable_queue", routing_key="order.created")
        channel.basic_qos(prefetch_count=1)
        channel.basic_consume(queue="reliable_queue", on_message_callback=callback)

        print("Worker connected, waiting on reliable_queue... (Ctrl + C to stop)")
        channel.start_consuming()
    except pika.exceptions.AMQPConnectionError as err:
        print("Connection problem:", err, "-> retry in 5s")
        time.sleep(5)
    except KeyboardInterrupt:
        print("Stopped")
        break