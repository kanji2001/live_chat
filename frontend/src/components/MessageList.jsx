import { formatTime } from '../utils/time';

function renderTicks(status) {
    if (!status) {
        return null;
    }

    if (status === 'sent') {
        return <span className="ml-1 text-[11px] text-gray-500">{'\u2713'}</span>;
    }

    if (status === 'delivered') {
        return <span className="ml-1 text-[11px] text-gray-500">{'\u2713\u2713'}</span>;
    }

    if (status === 'seen') {
        return <span className="ml-1 text-[11px] text-blue-500">{'\u2713\u2713'}</span>;
    }

    return null;
}

export default function MessageList({ messages, messageStatus, mySocketId, bottomRef }) {
    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-100 flex flex-col">
            {messages.map((message) => {
                const isMine = message.fromSocket && mySocketId && message.fromSocket === mySocketId;
                const senderLabel = message.sender || (isMine ? 'You' : 'Friend');
                return (
                    <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div
                            className={`max-w-[78%] p-3 my-2 rounded-[18px] text-sm leading-5 shadow-sm ${
                                isMine
                                    ? 'bg-[#DCF8C6] text-[#303030] rounded-br-2xl'
                                    : 'bg-white text-[#303030] rounded-bl-2xl'
                            }`}
                        >
                            <div className="break-words whitespace-pre-wrap">{message.text}</div>
                            <div className="flex justify-between items-center mt-1">
                                <div className="text-[11px] font-bold">{senderLabel}</div>
                                <div className="flex items-center">
                                    <span className="text-[11px] text-gray-500">{formatTime(message.ts)}</span>
                                    {isMine ? renderTicks(messageStatus[message.id]) : null}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
            <div ref={bottomRef} />
        </div>
    );
}

