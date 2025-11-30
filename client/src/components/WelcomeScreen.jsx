import { useAppStore } from '../store/appStore';

export default function WelcomeScreen() {
    const { startSearch, audioEnabled, videoEnabled } = useAppStore();

    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="max-w-2xl">
                <h2 className="text-4xl font-bold text-white mb-4">
                    Connect with strangers worldwide
                </h2>
                <p className="text-xl text-gray-400 mb-8">
                    Click "Start" to begin a random video chat
                </p>

                <button
                    onClick={startSearch}
                    className="px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-3 mx-auto"
                >
                    <span className="text-2xl">🎥</span>
                    Start Video Chat
                </button>

                <div className="mt-8 flex gap-6 justify-center text-gray-300">
                    <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                        <input
                            type="checkbox"
                            checked={audioEnabled}
                            onChange={() => useAppStore.setState({ audioEnabled: !audioEnabled })}
                            className="w-5 h-5 accent-primary"
                        />
                        <span>Enable Audio</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                        <input
                            type="checkbox"
                            checked={videoEnabled}
                            onChange={() => useAppStore.setState({ videoEnabled: !videoEnabled })}
                            className="w-5 h-5 accent-primary"
                        />
                        <span>Enable Video</span>
                    </label>
                </div>

                <div className="mt-12 grid grid-cols-3 gap-6 text-left">
                    <div className="bg-surface p-4 rounded-lg">
                        <div className="text-3xl mb-2">🌍</div>
                        <h3 className="font-semibold text-white mb-1">Global</h3>
                        <p className="text-sm text-gray-400">Connect with people worldwide</p>
                    </div>
                    <div className="bg-surface p-4 rounded-lg">
                        <div className="text-3xl mb-2">🔒</div>
                        <h3 className="font-semibold text-white mb-1">Secure</h3>
                        <p className="text-sm text-gray-400">Encrypted peer-to-peer calls</p>
                    </div>
                    <div className="bg-surface p-4 rounded-lg">
                        <div className="text-3xl mb-2">⚡</div>
                        <h3 className="font-semibold text-white mb-1">Fast</h3>
                        <p className="text-sm text-gray-400">Instant matching system</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
