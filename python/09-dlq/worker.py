import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()
channel.basic_qos(prefetch_count=1)


def callback(ch, method, properties, body):
    text = body.decode()
    print(f'Processing: "{text}"')

    try:
        if "fail" in text:
            raise Exception("Simulated failure")
        print("Done:", text)
        ch.basic_ack(delivery_tag=method.delivery_tag)
    except Exception as err:
        print("Error:", err, "-> sending to DLQ")
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)


channel.basic_consume(queue="tasks_queue", on_message_callback=callback)

print("Worker waiting on tasks_queue... (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()