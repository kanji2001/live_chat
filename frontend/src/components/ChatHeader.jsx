export default function ChatHeader({ userName, presenceLabel }) {
    const initial = userName ? userName.charAt(0).toUpperCase() : 'U';

    return (
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
            <div className="h-10 w-10 rounded-full bg-[#075E54] flex items-center justify-center text-white font-semibold">
                {initial}
            </div>
            <div className="flex-1">
                <div className="text-sm font-medium text-[#303030]">Private Chat</div>
                <div className="text-xs text-gray-500">{presenceLabel}</div>
            </div>
            <div className="text-sm text-gray-500">
                You: <span className="font-medium">{userName}</span>
            </div>
        </div>
    );
}

