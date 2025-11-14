export default function MessageComposer({ text, onChange, onSend, onKeyDown, disabled }) {
    return (
        <div className="px-4 py-3 border-t border-gray-200 bg-white">
            <div className="flex items-center justify-between gap-4 border border-gray-200 rounded-full">
                <textarea
                    rows={1}
                    value={text}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    placeholder="Type a message..."
                    className="w-full resize-none px-4 py-4 text-sm outline-none"
                />
                <button
                    onClick={onSend}
                    className="bg-green-500 text-white px-4 py-2 mr-2 rounded-full text-sm font-medium cursor-pointer disabled:opacity-50"
                    disabled={disabled}
                >
                    Send
                </button>
            </div>
        </div>
    );
}

