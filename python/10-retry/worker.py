import pika

MAX_RETRIES = 3

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost"))
channel = connection.channel()
channel.basic_qos(prefetch_count=1)


def callback(ch, method, properties, body):
    text = body.decode()
    headers = properties.headers or {}
    retry_count = headers.get("x-retry-count", 0)

    print(f'Processing: "{text}" (retry #{retry_count})')

    try:
        if "fail" in text:
            raise Exception("Permanent failure")
        if "flaky" in text and retry_count < 2:
            raise Exception("Temporary failure")
        print("Done:", text)
    except Exception as err:
        print("Error:", err)

        if retry_count < MAX_RETRIES:
            ch.basic_publish(
                exchange="",
                routing_key="orders_retry_queue",
                body=body,
                properties=pika.BasicProperties(
                    delivery_mode=pika.DeliveryMode.Persistent,
                    headers={"x-retry-count": retry_count + 1},
                ),
            )
            print(f"  -> retry in 5s ({retry_count + 1}/{MAX_RETRIES})")
        else:
            ch.basic_publish(
                exchange="",
                routing_key="orders_failed_queue",
                body=body,
                properties=pika.BasicProperties(
                    delivery_mode=pika.DeliveryMode.Persistent,
                    headers={"x-retry-count": retry_count},
                ),
            )
            print("  -> max retries reached, moved to orders_failed_queue")

    # success ho ya fail, original message ka kaam khatam
    ch.basic_ack(delivery_tag=method.delivery_tag)


channel.basic_consume(queue="orders_queue", on_message_callback=callback)

print("Worker waiting on orders_queue... (Ctrl + C to stop)")
try:
    channel.start_consuming()
except KeyboardInterrupt:
    connection.close()