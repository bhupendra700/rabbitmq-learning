import pika

# 1. Connection (guest/guest default hai)
connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))

# 2. Channel
channel = connection.channel()

# 3. Queue declare
channel.queue_declare(queue="hello" , durable=True)

# 4. Message bhejo (exchange="" matlab default exchange)
channel.basic_publish(
    exchange="",
    routing_key="hello",
    body="Hello RabbitMQ from Python!"
)

print("Sent: Hello RabbitMQ from Python!")

# 5. Band karo
connection.close()