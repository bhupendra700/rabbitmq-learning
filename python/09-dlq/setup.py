import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.exchange_declare(exchange="tasks_dlx", exchange_type="direct", durable=True)
channel.queue_declare(queue="tasks_dlq", durable=True)
channel.queue_bind(exchange="tasks_dlx", queue="tasks_dlq", routing_key="failed")

channel.queue_declare(
    queue="tasks_queue",
    durable=True,
    arguments={
        "x-dead-letter-exchange": "tasks_dlx",
        "x-dead-letter-routing-key": "failed",
    },
)

print("Setup done: tasks_queue -> (dead) -> tasks_dlx -> tasks_dlq")
connection.close()