import time
import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()

channel.queue_declare(queue="task_queue", durable=True)

def callback(ch, method, properties, body):
    text = body.decode()
    seconds = text.count(".")
    print("Received:", text)
    time.sleep(seconds)
    print("Done:", text)
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_qos(prefetch_count=1)
channel.basic_consume(queue="task_queue", on_message_callback=callback)

print("Worker waiting for tasks... (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    print("Stopped")
    connection.close()