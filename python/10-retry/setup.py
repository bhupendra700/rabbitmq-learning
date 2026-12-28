# Run order (python/10-retry, venv activate karke):
#   1. python setup.py               (ek baar, 3 queues banata hai)
#   2. python worker.py              (Terminal 1)
#   3. python send.py "normal job"   (Terminal 2: seedha process)
#      python send.py "flaky job"    (2 baar fail, 3rd try mai pass)
#      python send.py "fail job"     (hamesha fail, 3 retries ke baad failed queue)

import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.queue_declare(queue="orders_queue", durable=True)

channel.queue_declare(
    queue="orders_retry_queue",
    durable=True,
    arguments={
        "x-message-ttl": 5000,
        "x-dead-letter-exchange": "",
        "x-dead-letter-routing-key": "orders_queue",
    },
)

channel.queue_declare(queue="orders_failed_queue", durable=True)

print("Setup done")
connection.close()