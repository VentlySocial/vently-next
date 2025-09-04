// worker.js
import { parentPort } from 'worker_threads';

if (parentPort) {
// Listen for messages from the main thread
    parentPort.on('message', data => {
        console.log('Received message from main thread:', data);
    });
}
