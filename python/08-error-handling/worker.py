import sys
import time
import pika

if len(sys.argv) < 2 or sys.argv[1] not in ("requeue", "drop"):
    print("Usage: python worker.py <requeue|drop>")
    sys.exit(1)

mode = sys.argv[1]

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.queue_declare(queue="jobs_queue", durable=True)
channel.basic_qos(prefetch_count=1)

def callback(ch, method, properties, body):
    text = body.decode()
    print(f'Processing: "{text}" (redelivered: {method.redelivered})')

    try:
        if "fail" in text:
            raise Exception("Simulated failure")
        print("Done:", text)
        ch.basic_ack(delivery_tag=method.delivery_tag)
    except Exception as err:
        print("Error:", err)
        time.sleep(1)
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=(mode == "requeue"))


channel.basic_consume(queue="jobs_queue", on_message_callback=callback)

print(f'Worker started in "{mode}" mode (Ctrl + C to stop)')
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()