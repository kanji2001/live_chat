import { io } from 'socket.io-client';

export function connectWS() {
    return io('http://192.168.1.12:4600');
}
