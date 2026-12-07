const amqp = require("amqplib")

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672')
    const channel = await connection.createChannel();

    const queue = 'task_queue';
    await channel.assertQueue(queue, { durable: true })

    const msg = process.argv.slice(2).join(' ') || 'Hello World...';

    await channel.sendToQueue(queue, Buffer.from(msg), { persistent: true })
    console.log('Sent:', msg);

    await channel.close();
    await connection.close()
}

main().catch(console.error)