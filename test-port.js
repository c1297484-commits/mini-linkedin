const net = require('net');

const hosts = [
    'ac-szvc7qz-shard-00-00.wbfczhf.mongodb.net',
    'ac-szvc7qz-shard-00-01.wbfczhf.mongodb.net',
    'ac-szvc7qz-shard-00-02.wbfczhf.mongodb.net'
];
const port = 27017;

hosts.forEach(host => {
    const socket = new net.Socket();
    socket.setTimeout(2000);
    
    socket.on('connect', () => {
        console.log(`CONNECTED: ${host}:${port}`);
        socket.destroy();
    });
    
    socket.on('timeout', () => {
        console.log(`TIMEOUT: ${host}:${port}`);
        socket.destroy();
    });
    
    socket.on('error', (err) => {
        console.log(`ERROR: ${host}:${port} - ${err.message}`);
        socket.destroy();
    });
    
    socket.connect(port, host);
});
