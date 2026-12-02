const amqp = require('amqplib');

async function main(){
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
    const channel = await connection.createChannel();

    const queue = 'hello';
    await channel.assertQueue(queue , {durable : true});

    console.log('Waiting for message in queue:', queue);

    channel.consume(
        queue,
        (msg) => {
            console.log('Recevied:', msg.content.toString());
        },
        { noAck: true}
    );
}

main().catch(console.error)