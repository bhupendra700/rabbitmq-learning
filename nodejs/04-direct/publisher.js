// In terminal run :- node publisher.js info "User logged in", node publisher.js warning "Disk 80% full", node publisher.js error "DB connection failed"

const amqp = require('amqplib')

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672')
    const channel = await connection.createChannel();

    const exchange = 'logs_direct'
    await channel.assertExchange(exchange, 'direct', { durable: true })

    // usage: node publisher.js error "DB down"
    const severity = process.argv[2] || 'info';
    const msg = process.argv.slice(3).join(' ') || 'Something happened';

    // ab routing key matter karti hai
    channel.publish(exchange, severity, Buffer.from(msg), { persistent: true });
    console.log(`Published [${severity}]:`, msg);

    await channel.close();
    await connection.close();
}

main().catch(console.error)