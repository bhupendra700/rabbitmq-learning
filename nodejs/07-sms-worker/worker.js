// node worker.js

// check :- Invoke-RestMethod -Method Post -Uri http://localhost:8000/orders -ContentType "application/json" -Body '{"email":"a@b.com","item":"Pen","amount":50}'


const amqp = require('amqplib');

const EXCHANGE = 'shop_events';
const QUEUE = 'sms_queue';

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();

    await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
    await channel.assertQueue(QUEUE, { durable: true });
    await channel.bindQueue(QUEUE, EXCHANGE, 'order.created');

    channel.prefetch(1);
    console.log('SMS worker waiting for orders...');

    channel.consume(
        QUEUE,
        (msg) => {
            const order = JSON.parse(msg.content.toString()); // bytes -> text -> object
            console.log(`Sending SMS for order #${order.orderId} (${order.item})...`);

            setTimeout(() => {
                console.log('SMS sent');
                channel.ack(msg);
            }, 2000); // fake slow kaam
        },
        { noAck: false }
    );
}

main().catch(console.error);