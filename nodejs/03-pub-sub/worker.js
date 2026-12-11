// run like this in terminal:- node worker.js email, node worker.js sms, node worker.js analytics

const amqp = require('amqplib');

async function main() {
  const name = process.argv[2]; // email, sms ya analytics
  if (!name) {
    console.log('Usage: node worker.js <email|sms|analytics>');
    process.exit(1);
  }

  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  const exchange = 'order_events';
  await channel.assertExchange(exchange, 'fanout', { durable: true });

  // har worker ki apni NAAM wali, durable queue
  const queue = `${name}_queue`;
  await channel.assertQueue(queue, { durable: true });
  await channel.bindQueue(queue, exchange, '');

  console.log(`[${name}] waiting on ${queue}...`);

  channel.consume(
    queue,
    (msg) => {
      console.log(`[${name}] Received:`, msg.content.toString());
      channel.ack(msg);
    },
    { noAck: false }
  );
}

main().catch(console.error);