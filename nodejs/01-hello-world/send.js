const amqp = require('amqplib');

async function main() {
    // 1. RabbitMQ se connection
    const connection = await amqp.connect('amqp://localhost:5672');

    // 2. Channel (connection ke andar ka halka raasta, kaam yahi se hota hai)
    const channel = await connection.createChannel();

    // 3. Queue declare (nahi hai to ban jayegi, hai to wahi use hogi)
    const queue = 'hello';
    await channel.assertQueue(queue, { durable: true });

    channel.sendToQueue(queue , Buffer.from('Hello RabbitMQ!')); // Message yaha se send ho raha hai
    console.log('Sent: Hello RabbitMQ!')

    await channel.close();
    await connection.close();
}

main().catch(console.error);