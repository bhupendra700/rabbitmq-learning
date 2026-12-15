//In terminal run :- node worker.js alert error , node worker.js file info warning error

const amqp = require('amqplib');

async function main() {
    // usage: node worker.js <name> <key1> <key2> ...
    const [name, ...keys] = process.argv.slice(2);

    if (!name || keys.length === 0) {
        console.log('Usage: node worker.js <name> <key1> [key2...]');
        console.log('Example: node worker.js file info warning error');
        process.exit(1);
    }

    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();

    const exchange = 'logs_direct';
    await channel.assertExchange(exchange, 'direct', { durable: true });

    const queue = `${name}_queue`;
    await channel.assertQueue(queue, { durable: true });

    // har key ke liye ek binding
    for (const key of keys) {
        await channel.bindQueue(queue, exchange, key);
    }

    console.log(`[${name}] listening for: ${keys.join(', ')}`);

    channel.consume(
        queue,
        (msg) => {
            console.log(`[${name}] ${msg.fields.routingKey}:`, msg.content.toString());
            channel.ack(msg);
        },
        { noAck: false }
    );
}

main().catch(console.error)