import { useCallback, useEffect, useRef, useState } from 'react';
import { connectWS } from '../ws';

function generateId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeMessage(rawMessage, fallbackFromSocket) {
    let base;

    if (typeof rawMessage === 'object' && rawMessage !== null) {
        base = { ...rawMessage };
    } else if (rawMessage !== undefined && rawMessage !== null) {
        base = { text: String(rawMessage) };
    } else {
        base = { text: '' };
    }

    if (!base.id) {
        base.id = generateId();
    }

    if (!base.ts) {
        base.ts = Date.now();
    }

    base.text = base.text !== undefined ? String(base.text) : '';
    base.fromSocket = base.fromSocket ? String(base.fromSocket) : fallbackFromSocket || '';

    return base;
}

export function useChatConnection({ userName, friendSocketId }) {
    const socketRef = useRef(null);
    const bottomRef = useRef(null);
    const typingTimer = useRef(null);
    const incomingTypingTimer = useRef(null);

    const [mySocketId, setMySocketId] = useState('');
    const [messages, setMessages] = useState([]);
    const [messageStatus, setMessageStatus] = useState({});
    const [isFriendOnline, setIsFriendOnline] = useState(false);
    const [lastSeen, setLastSeen] = useState(null);
    const [isFriendTyping, setIsFriendTyping] = useState(false);

    useEffect(() => {
        setMessages([]);
        setMessageStatus({});
        setIsFriendTyping(false);
        setIsFriendOnline(false);
        setLastSeen(null);

        const ws = connectWS();
        socketRef.current = ws;

        const handleConnect = () => {
            setMySocketId(ws.id);
            console.log('My socket id:', ws.id);
            ws.emit('joinRoom', userName);
        };

        const handlePresenceSnapshot = ({ online = [] } = {}) => {
            if (friendSocketId && online.includes(friendSocketId)) {
                setIsFriendOnline(true);
            }
        };

        const handleUserOnline = ({ socketId } = {}) => {
            if (!socketId) return;
            if (socketId === friendSocketId) {
                setIsFriendOnline(true);
                setLastSeen(null);
                setIsFriendTyping(false);
                clearTimeout(incomingTypingTimer.current);
            }
        };

        const handleUserOffline = ({ socketId, ts } = {}) => {
            if (!socketId) return;
            if (socketId === friendSocketId) {
                setIsFriendOnline(false);
                setLastSeen(ts || Date.now());
                setIsFriendTyping(false);
                clearTimeout(incomingTypingTimer.current);
            }
        };

        const handleChatMessage = (incoming) => {
            const message = normalizeMessage(incoming, friendSocketId);
            let wasAdded = false;

            setMessages((prev) => {
                const exists = prev.some((m) => m.id === message.id);
                if (exists) {
                    return prev;
                }
                wasAdded = true;
                return [...prev, message];
            });

            if (wasAdded && message.fromSocket) {
                ws.emit('chatMessageReceived', {
                    messageId: message.id,
                    to: message.fromSocket,
                });
                ws.emit('messageSeen', {
                    messageId: message.id,
                    to: message.fromSocket,
                });
            }
        };

        const handleMessageDelivered = ({ messageId } = {}) => {
            if (!messageId) return;
            setMessageStatus((prev) => {
                const current = prev[messageId];
                if (current === 'seen' || current === 'delivered') {
                    return prev;
                }
                return {
                    ...prev,
                    [messageId]: 'delivered',
                };
            });
        };

        const handleMessageSeen = ({ messageId } = {}) => {
            if (!messageId) return;
            setMessageStatus((prev) => {
                if (prev[messageId] === 'seen') {
                    return prev;
                }
                return {
                    ...prev,
                    [messageId]: 'seen',
                };
            });
        };

        const handleTyping = ({ from } = {}) => {
            if (from && from === friendSocketId) {
                setIsFriendTyping(true);
                clearTimeout(incomingTypingTimer.current);
                incomingTypingTimer.current = setTimeout(() => {
                    setIsFriendTyping(false);
                }, 2000);
            }
        };

        const handleStopTyping = ({ from } = {}) => {
            if (from && from === friendSocketId) {
                setIsFriendTyping(false);
                clearTimeout(incomingTypingTimer.current);
            }
        };

        ws.on('connect', handleConnect);
        ws.on('presenceSnapshot', handlePresenceSnapshot);
        ws.on('userOnline', handleUserOnline);
        ws.on('userOffline', handleUserOffline);
        ws.on('chatMessage', handleChatMessage);
        ws.on('messageDelivered', handleMessageDelivered);
        ws.on('messageSeen', handleMessageSeen);
        ws.on('typing', handleTyping);
        ws.on('stopTyping', handleStopTyping);

        return () => {
            clearTimeout(typingTimer.current);
            clearTimeout(incomingTypingTimer.current);
            ws.off('connect', handleConnect);
            ws.off('presenceSnapshot', handlePresenceSnapshot);
            ws.off('userOnline', handleUserOnline);
            ws.off('userOffline', handleUserOffline);
            ws.off('chatMessage', handleChatMessage);
            ws.off('messageDelivered', handleMessageDelivered);
            ws.off('messageSeen', handleMessageSeen);
            ws.off('typing', handleTyping);
            ws.off('stopTyping', handleStopTyping);
            ws.disconnect();
        };
    }, [userName, friendSocketId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const notifyTyping = useCallback(
        (text) => {
            const ws = socketRef.current;
            if (!ws || !friendSocketId) {
                return;
            }

            const trimmed = text.trim();
            if (!trimmed) {
                ws.emit('stopTyping', { to: friendSocketId, from: ws.id });
                clearTimeout(typingTimer.current);
                return;
            }

            ws.emit('typing', { to: friendSocketId, from: ws.id });
            clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(() => {
                ws.emit('stopTyping', { to: friendSocketId, from: ws.id });
            }, 1000);
        },
        [friendSocketId]
    );

    useEffect(() => {
        return () => {
            clearTimeout(typingTimer.current);
            clearTimeout(incomingTypingTimer.current);
        };
    }, []);

    const sendMessage = useCallback(
        (text) => {
            const ws = socketRef.current;
            if (!ws || !friendSocketId) {
                return false;
            }

            const trimmed = text.trim();
            if (!trimmed) {
                return false;
            }

            const socketId = ws.id || mySocketId;
            const message = {
                id: generateId(),
                sender: userName,
                text: trimmed,
                ts: Date.now(),
                fromSocket: socketId,
            };

            setMessages((prev) => [...prev, message]);
            setMessageStatus((prev) => ({
                ...prev,
                [message.id]: 'sent',
            }));

            ws.emit('chatMessage', friendSocketId, message);
            return true;
        },
        [friendSocketId, mySocketId, userName]
    );

    return {
        socketRef,
        bottomRef,
        messages,
        messageStatus,
        isFriendOnline,
        lastSeen,
        isFriendTyping,
        mySocketId,
        sendMessage,
        notifyTyping,
    };
}

