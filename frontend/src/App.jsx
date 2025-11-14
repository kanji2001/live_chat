import { useState } from 'react';
import ChatWindow from './components/ChatWindow';

export default function App() {
    const [showNamePopup, setShowNamePopup] = useState(true);
    const [showFriendPopup, setShowFriendPopup] = useState(false);
    const [inputName, setInputName] = useState('');
    const [inputFriendSocketId, setInputFriendSocketId] = useState('');
    const [userName, setUserName] = useState('');
    const [friendSocketId, setFriendSocketId] = useState('');

    function handleNameSubmit(event) {
        event.preventDefault();
        const trimmed = inputName.trim();
        if (!trimmed) return;

        setUserName(trimmed);
        setShowNamePopup(false);
        setShowFriendPopup(true);
    }

    function handleFriendSubmit(event) {
        event.preventDefault();
        const trimmed = inputFriendSocketId.trim();
        if (!trimmed) return;

        setFriendSocketId(trimmed);
        setShowFriendPopup(false);
    }

    return (
        <div className="min-h-screen bg-zinc-100 p-4 font-inter">
            {showNamePopup && (
                <div className="fixed inset-0 flex items-center justify-center z-40">
                    <div className="bg-white rounded-xl shadow-lg max-w-md p-6">
                        <h1 className="text-xl font-semibold text-black">Enter your name</h1>
                        <form onSubmit={handleNameSubmit} className="mt-4">
                            <input
                                autoFocus
                                value={inputName}
                                onChange={(event) => setInputName(event.target.value)}
                                className="w-full border border-gray-200 rounded-md px-3 py-2"
                                placeholder="Your name"
                            />
                            <button
                                type="submit"
                                className="block ml-auto mt-3 px-4 py-1.5 rounded-full bg-green-500 text-white font-medium"
                            >
                                Continue
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showFriendPopup && (
                <div className="fixed inset-0 flex items-center justify-center z-40">
                    <div className="bg-white rounded-xl shadow-lg max-w-md p-6">
                        <h1 className="text-xl font-semibold text-black">Enter Friend's Socket ID</h1>
                        <form onSubmit={handleFriendSubmit} className="mt-4">
                            <input
                                autoFocus
                                value={inputFriendSocketId}
                                onChange={(event) => setInputFriendSocketId(event.target.value)}
                                className="w-full border border-gray-200 rounded-md px-3 py-2"
                                placeholder="Friend's socket ID"
                            />
                            <button
                                type="submit"
                                className="block ml-auto mt-3 px-4 py-1.5 rounded-full bg-green-500 text-white font-medium"
                            >
                                Save
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {!showNamePopup && !showFriendPopup && (
                <ChatWindow userName={userName} friendSocketId={friendSocketId} />
            )}
        </div>
    );
}
