const amqp = require('amqplib');

const MAX_RETRIES = 3;

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();
  channel.prefetch(1);

  console.log('Worker waiting on orders_queue...');

  channel.consume(
    'orders_queue',
    (msg) => {
      const text = msg.content.toString();
      const headers = msg.properties.headers || {};
      const retryCount = headers['x-retry-count'] || 0;

      console.log(`Processing: "${text}" (retry #${retryCount})`);

      try {
        if (text.includes('fail')) {
          throw new Error('Permanent failure');
        }
        if (text.includes('flaky') && retryCount < 2) {
          throw new Error('Temporary failure');
        }
        console.log('Done:', text);
      } catch (err) {
        console.log('Error:', err.message);

        if (retryCount < MAX_RETRIES) {
          channel.sendToQueue('orders_retry_queue', msg.content, {
            persistent: true,
            headers: { 'x-retry-count': retryCount + 1 },
          });
          console.log(`  -> retry in 5s (${retryCount + 1}/${MAX_RETRIES})`);
        } else {
          channel.sendToQueue('orders_failed_queue', msg.content, {
            persistent: true,
            headers: { 'x-retry-count': retryCount },
          });
          console.log('  -> max retries reached, moved to orders_failed_queue');
        }
      }

      // success ho ya fail, original message ka kaam khatam
      channel.ack(msg);
    },
    { noAck: false }
  );
}

main().catch(console.error);