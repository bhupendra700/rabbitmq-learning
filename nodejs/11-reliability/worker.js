// Run: node worker.js
// Test: RabbitMQ chalte hue worker ke saath "docker restart rabbitmq" chala,
//       worker khud reconnect hona chahiye.

const amqp = require('amqplib');

const URL = 'amqp://guest:guest@localhost:5672';
let reconnecting = false;

function scheduleReconnect() {
    if (reconnecting) return; // close aur error dono aayein to ek hi baar
    reconnecting = true;
    console.log('Reconnecting in 5s...');
    setTimeout(() => {
        reconnecting = false;
        start();
    }, 5000);
}

async function start() {
    try {
        const connection = await amqp.connect(URL);
        connection.on('error', (err) => console.log('Connection error:', err.message));
        connection.on('close', () => {
            console.log('Connection closed');
            scheduleReconnect();
        });

        const channel = await connection.createChannel();
        await channel.assertExchange('reliable_events', 'topic', { durable: true });
        await channel.assertQueue('reliable_queue', { durable: true });
        await channel.bindQueue('reliable_queue', 'reliable_events', 'order.created');
        channel.prefetch(1);

        console.log('Worker connected, waiting on reliable_queue...');

        channel.consume(
            'reliable_queue',
            (msg) => {
                console.log('Received:', msg.content.toString());
                channel.ack(msg);
            },
            { noAck: false }
        );
    } catch (err) {
        console.log('Connect failed:', err.message);
        scheduleReconnect();
    }
}

start();