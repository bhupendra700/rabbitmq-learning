# Run order (python/08-error-handling, venv activate karke):
#   1. python worker.py requeue       (Terminal 1: fail hone pe message wapas queue mai)
#      python worker.py drop          (ya: fail hone pe message delete)
#   2. python send.py "normal job"    (Terminal 2: process hoga, ack)
#   3. python send.py "fail this job" (Terminal 2: poison message, text mai "fail" hona chahiye)
#
# Note: ek queue (jobs_queue) pe ek hi worker chalana.
# Experiment 2 ke baad UI mai jobs_queue ko Purge kar dena (requeue mode ka message atka rehta hai).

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