// Terminal 4: publisher
// node publisher.js order.created "Order #1"
// node publisher.js order.cancelled "Order #2"
// node publisher.js payment.failed "Card declined"
// node publisher.js order.item.added "Pen added"
// node publisher.js payment.card.failed "Visa declined"

const amqp = require('amqplib');

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672')
    const channel = await connection.createChannel();

    const exchange = 'events_topic'
    await channel.assertExchange(exchange, 'topic', { durable: true })

    // usage: node publisher.js order.created "Order #1"
    const key = process.argv[2] || 'order.created';
    const msg = process.argv.slice(3).join(' ') || 'Something happened';

    channel.publish(exchange, key, Buffer.from(msg), { persistent: true });
    console.log(`Published [${key}]:`, msg);

    await channel.close();
    await connection.close();
}

main().catch(console.error);