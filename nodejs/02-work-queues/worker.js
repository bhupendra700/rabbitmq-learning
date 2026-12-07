const amqp = require('amqplib')

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();

    const queue = 'task_queue';
    await channel.assertQueue(queue, { durable: true });

    // ek baar mai sirf 1 message do
    channel.prefetch(1);

    console.log('Worker waiting for tasks...');

    channel.consume(
        queue,
        (msg) => {
            const text = msg.content.toString();

            // message mai jitne "." hain utne second ka kaam (fake kaam)
            const seconds = text.split('.').length - 1;

            console.log('Received:', text);

            setTimeout(() => {
                console.log('Done:', text);
                channel.ack(msg); // ab RabbitMQ message delete kar sakta hai
              }, seconds * 1000);
        },
        {noAck: false}
    )
}

main().catch(console.error)