import { useAppStore } from '../store/appStore';

export default function Header() {
    const { connectionStatus } = useAppStore();

    const getStatusColor = () => {
        switch (connectionStatus) {
            case 'connected':
                return 'bg-success';
            case 'disconnected':
                return 'bg-gray-500';
            case 'error':
                return 'bg-danger';
            default:
                return 'bg-gray-500';
        }
    };

    const getStatusText = () => {
        switch (connectionStatus) {
            case 'connected':
                return 'Connected';
            case 'disconnected':
                return 'Disconnected';
            case 'error':
                return 'Connection Error';
            default:
                return 'Connecting...';
        }
    };

    return (
        <header className="bg-surface border-b border-surface-light">
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        VideoChatRandom
                    </h1>

                    {/* Connection Status */}
                    <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor()}`}></div>
                        <span className="text-sm text-gray-300">{getStatusText()}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
