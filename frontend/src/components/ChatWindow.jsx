import { useEffect, useState } from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageComposer from './MessageComposer';
import { useChatConnection } from '../hooks/useChatConnection';
import { formatLastSeen } from '../utils/time';

export default function ChatWindow({ userName, friendSocketId }) {
    const [text, setText] = useState('');

    const {
        bottomRef,
        messages,
        messageStatus,
        isFriendOnline,
        lastSeen,
        isFriendTyping,
        mySocketId,
        sendMessage,
        notifyTyping,
    } = useChatConnection({ userName, friendSocketId });

    useEffect(() => {
        return () => {
            notifyTyping('');
        };
    }, [notifyTyping]);

    const handleSend = () => {
        if (sendMessage(text)) {
            setText('');
        }
    };

    const handleInputChange = (event) => {
        const nextText = event.target.value;
        setText(nextText);
        notifyTyping(nextText);
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    };

    let presenceLabel = 'Offline';
    if (isFriendTyping) {
        presenceLabel = 'typing...';
    } else if (isFriendOnline) {
        presenceLabel = 'Online';
    } else if (lastSeen) {
        presenceLabel = `Last seen ${formatLastSeen(lastSeen)}`;
    }

    return (
        <div className="w-full h-[90vh] bg-white rounded-xl shadow-md flex flex-col overflow-hidden">
            <ChatHeader userName={userName} presenceLabel={presenceLabel} />
            <MessageList
                messages={messages}
                messageStatus={messageStatus}
                mySocketId={mySocketId}
                bottomRef={bottomRef}
            />
            <MessageComposer
                text={text}
                onChange={handleInputChange}
                onSend={handleSend}
                onKeyDown={handleKeyDown}
                disabled={!friendSocketId}
            />
        </div>
    );
}

