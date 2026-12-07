import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))

channel = connection.channel()

channel.queue_declare(queue="hello" , durable=True)

def callback(ch , method , properties, body):
    print("Received:", body.decode())

channel.basic_consume(queue="hello", on_message_callback=callback, auto_ack=True)

print("Waiting for messages in queue: hello (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    print("Stopped")
    connection.close()