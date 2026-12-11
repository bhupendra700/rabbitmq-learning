//run like this in terminal:- node publisher.js "Order #201 placed"

const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  const exchange = 'order_events';
  // exchange declare: naam, type = fanout
  await channel.assertExchange(exchange, 'fanout', { durable: true });

  const msg = process.argv.slice(2).join(' ') || 'Order #101 placed';

  channel.publish(exchange, '', Buffer.from(msg), { persistent: true });
  console.log('Published:', msg);

  await channel.close();
  await connection.close();
}

main().catch(console.error);