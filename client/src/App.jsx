import { useState, useEffect } from 'react';
import { useAppStore } from './store/appStore';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import VideoPlayer from './components/VideoPlayer';
import WelcomeScreen from './components/WelcomeScreen';
import SearchingScreen from './components/SearchingScreen';
import ChatControls from './components/ChatControls';
import TextChat from './components/TextChat';

function App() {
    const {
        initializeWebSocket,
        isSearching,
        isInChat,
        localStream,
        remoteStream,
    } = useAppStore();

    const [isChatOpen, setIsChatOpen] = useState(false);

    useEffect(() => {
        initializeWebSocket();
    }, [initializeWebSocket]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-bg to-[#1a1f35]">
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#1e293b',
                        color: '#fff',
                        borderRadius: '0.5rem',
                    },
                    success: {
                        iconTheme: {
                            primary: '#10b981',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#ef4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />

            <Header />

            <main className="max-w-7xl mx-auto px-6 py-8">
                {/* Video Section */}
                {(isSearching || isInChat) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        <VideoPlayer stream={localStream} label="You" muted mirrored />
                        <VideoPlayer stream={remoteStream} label="Stranger" />
                    </div>
                )}

                {/* Controls Section */}
                <div className="bg-surface rounded-xl p-8 shadow-2xl">
                    {!isSearching && !isInChat && <WelcomeScreen />}
                    {isSearching && <SearchingScreen />}
                    {isInChat && (
                        <ChatControls
                            onToggleChat={() => setIsChatOpen(!isChatOpen)}
                            isChatOpen={isChatOpen}
                        />
                    )}
                </div>
            </main>

            {/* Text Chat */}
            <TextChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        </div>
    );
}

export default App;
