// Run order (nodejs/10-retry):
//   1. node setup.js               (ek baar, 3 queues banata hai)
//   2. node worker.js              (Terminal 1)
//   3. node send.js "normal job"   (Terminal 2: seedha process)
//      node send.js "flaky job"    (2 baar fail, 3rd try mai pass)
//      node send.js "fail job"     (hamesha fail, 3 retries ke baad failed queue)

const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  // 1. Main queue
  await channel.assertQueue('orders_queue', { durable: true });

  // 2. Retry queue: 5 sec rukta hai, phir wapas orders_queue mai
  await channel.assertQueue('orders_retry_queue', {
    durable: true,
    arguments: {
      'x-message-ttl': 5000,
      'x-dead-letter-exchange': '',
      'x-dead-letter-routing-key': 'orders_queue',
    },
  });

  // 3. Failed queue: final DLQ, yahan insaan dekhega
  await channel.assertQueue('orders_failed_queue', { durable: true });

  console.log('Setup done');
  await channel.close();
  await connection.close();
}

main().catch(console.error);