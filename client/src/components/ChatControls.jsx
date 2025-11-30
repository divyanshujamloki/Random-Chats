import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import {
    FiMic,
    FiMicOff,
    FiVideo,
    FiVideoOff,
    FiMessageSquare,
    FiSkipForward,
    FiX,
} from 'react-icons/fi';

export default function ChatControls({ onToggleChat, isChatOpen }) {
    const {
        nextPartner,
        stopChat,
        toggleAudio,
        toggleVideo,
        audioEnabled,
        videoEnabled,
    } = useAppStore();

    return (
        <div className="space-y-4">
            {/* Connection Status */}
            <div className="flex items-center justify-center gap-2 text-success">
                <div className="w-2.5 h-2.5 bg-success rounded-full animate-pulse"></div>
                <span className="font-medium">Connected to stranger</span>
            </div>

            {/* Main Actions */}
            <div className="flex gap-3 justify-center">
                <button
                    onClick={nextPartner}
                    className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg"
                >
                    <FiSkipForward className="w-5 h-5" />
                    Next
                </button>
                <button
                    onClick={stopChat}
                    className="px-6 py-3 bg-danger hover:bg-red-600 text-white rounded-lg font-medium transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg"
                >
                    <FiX className="w-5 h-5" />
                    Stop
                </button>
            </div>

            {/* Media Controls */}
            <div className="flex gap-3 justify-center">
                <button
                    onClick={toggleAudio}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all transform hover:scale-110 shadow-lg ${audioEnabled
                            ? 'bg-primary hover:bg-primary-dark'
                            : 'bg-surface-light hover:bg-gray-600'
                        }`}
                    title={audioEnabled ? 'Mute Audio' : 'Unmute Audio'}
                >
                    {audioEnabled ? (
                        <FiMic className="w-6 h-6 text-white" />
                    ) : (
                        <FiMicOff className="w-6 h-6 text-white" />
                    )}
                </button>

                <button
                    onClick={toggleVideo}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all transform hover:scale-110 shadow-lg ${videoEnabled
                            ? 'bg-primary hover:bg-primary-dark'
                            : 'bg-surface-light hover:bg-gray-600'
                        }`}
                    title={videoEnabled ? 'Stop Video' : 'Start Video'}
                >
                    {videoEnabled ? (
                        <FiVideo className="w-6 h-6 text-white" />
                    ) : (
                        <FiVideoOff className="w-6 h-6 text-white" />
                    )}
                </button>

                <button
                    onClick={onToggleChat}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition-all transform hover:scale-110 shadow-lg ${isChatOpen
                            ? 'bg-primary hover:bg-primary-dark'
                            : 'bg-surface-light hover:bg-gray-600'
                        }`}
                    title="Toggle Text Chat"
                >
                    <FiMessageSquare className="w-6 h-6 text-white" />
                </button>
            </div>
        </div>
    );
}
