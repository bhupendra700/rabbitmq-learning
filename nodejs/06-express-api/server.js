// run:- node server.js

// check in terminal:- Invoke-RestMethod -Method Post -Uri http://localhost:3000/orders -ContentType "application/json" -Body '{"email":"a@b.com","item":"Pen","amount":50}'

const express = require('express');
const amqp = require('amqplib');

const app = express();
app.use(express.json()); // JSON body padhne ke liye

const EXCHANGE = 'shop_events';
let channel; // ek baar banega, sab requests reuse karengi

async function connectRabbit() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    channel = await connection.createChannel();
    await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
    console.log('RabbitMQ connected');
}

app.post('/orders', (req, res) => {
    const { email, item, amount } = req.body;

    if (!email || !item) {
        return res.status(400).json({ error: 'email and item are required' });
    }

    const order = {
        orderId: Date.now(),
        email,
        item,
        amount,
        createdAt: new Date().toISOString(),
    };

    // Asli project mai yahan DB mai order save hota

    channel.publish(
        EXCHANGE,
        'order.created',
        Buffer.from(JSON.stringify(order)),
        { persistent: true, contentType: 'application/json' }
    );

    res.status(201).json({ message: 'Order placed', orderId: order.orderId });
})

connectRabbit()
    .then(() => {
        app.listen(3000, () => console.log('API running on http://localhost:3000'));
    })
    .catch((err) => {
        console.error('Failed to connect to RabbitMQ:', err.message);
        process.exit(1);
    });