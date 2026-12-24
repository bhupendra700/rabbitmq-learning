import pika

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()


def callback(ch, method, properties, body):
    death = properties.headers["x-death"][0]
    print("--- Dead message ---")
    print("Body          :", body.decode())
    print("Original queue:", death["queue"])
    print("Reason        :", death["reason"])
    print("Times died    :", death["count"])
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_consume(queue="tasks_dlq", on_message_callback=callback)

print("Reading tasks_dlq... (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()