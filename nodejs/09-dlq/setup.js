const amqp = require('amqplib');

async function main() {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();

    // 1. Dead letter exchange + dead letter queue
    await channel.assertExchange('tasks_dlx' , 'direct' , { durable: true })
    await channel.assertQueue('tasks_dlq', { durable: true });
    await channel.bindQueue('tasks_dlq', 'tasks_dlx', 'failed');

    // 2. Main queue, jisko bataya ki dead messages kahan jaayein
  await channel.assertQueue('tasks_queue', {
    durable: true,
    arguments: {
      'x-dead-letter-exchange': 'tasks_dlx',
      'x-dead-letter-routing-key': 'failed',
    },
  });

  console.log('Setup done: tasks_queue -> (dead) -> tasks_dlx -> tasks_dlq');

  await channel.close();
  await connection.close();
}

main().catch(console.error);