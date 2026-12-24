// Run order (nodejs/08-error-handling):
//   1. node worker.js requeue      (Terminal 1: fail hone pe message wapas queue mai)
//      node worker.js drop         (ya: fail hone pe message delete)
//   2. node send.js "normal job"   (Terminal 2: process hoga, ack)
//   3. node send.js "fail this job" (Terminal 2: poison message, text mai "fail" hona chahiye)
//
// Note: ek queue (jobs_queue) pe ek hi worker chalana.
// Experiment 2 ke baad UI mai jobs_queue ko Purge kar dena (requeue mode ka message atka rehta hai).

const amqp = require('amqplib');

async function main() {
    // usage: node worker.js requeue   ya   node worker.js drop
    const mode = process.argv[2];
    if (mode !== 'requeue' && mode !== 'drop') {
        console.log('Usage: node worker.js <requeue|drop>');
        process.exit(1);
    }

    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();

    const queue = 'jobs_queue';
    await channel.assertQueue(queue, { durable: true });
    channel.prefetch(1);

    console.log(`Worker started in "${mode}" mode`);

    channel.consume(
        queue,
        (msg) => {
            const text = msg.content.toString();
            console.log(`Processing: "${text}" (redelivered: ${msg.fields.redelivered})`);

            try {
                if (text.includes('fail')) {
                    throw new Error('Simulated failure');
                }

                console.log('Done:', text);
                channel.ack(msg)
            } catch (err) {
                console.log('Error:', err.message);
                
                // 1 second ruk ke nack, taaki terminal mai dikh sake
                setTimeout(() => {
                    channel.nack(msg, false, mode === 'requeue');
                }, 1000)
            }
        },
        { noAck: false }
    )
}

main().catch(console.error)