// Run order (nodejs/11-reliability):
//   1. node worker.js                          (pehle, taaki queue + binding ban jaye)
//   2. node publisher.js order.created "Order #1"   -> CONFIRMED
//   3. node publisher.js random.key "Lost"          -> RETURNED (koi queue bound nahi)

const amqp = require('amqplib');

async function main() {
  const key = process.argv[2] || 'order.created';
  const msg = process.argv.slice(3).join(' ') || 'Order #1';

  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  // confirm channel: har publish ka broker se jawab aata hai
  const channel = await connection.createConfirmChannel();
  await channel.assertExchange('reliable_events', 'topic', { durable: true });

  // mandatory message route na hua to ye event chalta hai
  channel.on('return', (m) => {
    console.log(`RETURNED (no queue): [${m.fields.routingKey}]`, m.content.toString());
  });

  channel.publish(
    'reliable_events',
    key,
    Buffer.from(msg),
    { persistent: true, mandatory: true },
    (err) => {
      if (err) console.log('NACKED by broker:', msg);
      else console.log('CONFIRMED by broker:', msg);
    }
  );

  await channel.waitForConfirms(); // sab confirms aane tak ruko
  await channel.close();
  await connection.close();
}

main().catch((err) => console.error('Publish failed:', err.message));