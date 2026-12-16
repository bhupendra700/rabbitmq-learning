// Terminal 1: sirf order.<ek word> e.g:- node worker.js order "order.*"

// Terminal 2: kuch bhi .failed e.g:- node worker.js alert "*.failed"

// Terminal 3: sab kuch e.g:- node worker.js audit "#"

const amqp = require('amqplib');

async function main() {
  // usage: node worker.js <name> <pattern1> <pattern2> ...
  const [name, ...patterns] = process.argv.slice(2);
  if (!name || patterns.length === 0) {
    console.log('Usage: node worker.js <name> <pattern1> [pattern2...]');
    console.log('Example: node worker.js alert "*.failed"');
    process.exit(1);
  }

  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  const exchange = 'events_topic';
  await channel.assertExchange(exchange, 'topic', { durable: true });

  const queue = `${name}_queue`;
  await channel.assertQueue(queue, { durable: true });

  for (const pattern of patterns) {
    await channel.bindQueue(queue, exchange, pattern);
  }

  console.log(`[${name}] listening for: ${patterns.join(', ')}`);

  channel.consume(
    queue,
    (msg) => {
      console.log(`[${name}] ${msg.fields.routingKey}:`, msg.content.toString());
      channel.ack(msg);
    },
    { noAck: false }
  );
}

main().catch(console.error);