const amqp = require('amqplib');

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();
    channel.prefetch(1);

    console.log('Worker waiting on tasks_queue...');

    channel.consume(
        'tasks_queue',
        (msg) => {
            const text = msg.content.toString();
            console.log(`Processing: "${text}"`);

            try {
                if (text.includes('fail')) {
                    throw new Error('Simulated failure');
                }
                console.log('Done:', text);
                channel.ack(msg);
            } catch (err) {
                console.log('Error:', err.message, '-> sending to DLQ');
                channel.nack(msg, false, false); // requeue = false
            }
        },
        { noAck: false }
    );
}

main().catch(console.error);