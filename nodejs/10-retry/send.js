// Usage: node send.js "normal job"   ya   "flaky job"   ya   "fail job"

const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  const msg = process.argv.slice(2).join(' ') || 'normal job';
  channel.sendToQueue('orders_queue', Buffer.from(msg), { persistent: true });
  console.log('Sent:', msg);

  await channel.close();
  await connection.close();
}

main().catch(console.error);