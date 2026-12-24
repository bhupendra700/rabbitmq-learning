// (dead messages dekhne ke liye)

const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  console.log('Reading tasks_dlq...');

  channel.consume(
    'tasks_dlq',
    (msg) => {
      const death = msg.properties.headers['x-death'][0];
      console.log('--- Dead message ---');
      console.log('Body          :', msg.content.toString());
      console.log('Original queue:', death.queue);
      console.log('Reason        :', death.reason);
      console.log('Times died    :', death.count);
      channel.ack(msg);
    },
    { noAck: false }
  );
}

main().catch(console.error);