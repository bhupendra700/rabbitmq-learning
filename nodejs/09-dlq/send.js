const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  // queue setup.js ne bana di hai, yahan sirf bhejna hai
  const msg = process.argv.slice(2).join(' ') || 'normal job';
  channel.sendToQueue('tasks_queue', Buffer.from(msg), { persistent: true });
  console.log('Sent:', msg);

  await channel.close();
  await connection.close();
}

main().catch(console.error);