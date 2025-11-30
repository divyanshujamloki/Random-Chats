import { useAppStore } from '../store/appStore';

export default function SearchingScreen() {
    const { stopSearch } = useAppStore();

    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="max-w-md">
                <div className="mb-8">
                    <div className="inline-block animate-spin">
                        <div className="w-16 h-16 border-4 border-surface-light border-t-primary rounded-full"></div>
                    </div>
                </div>

                <h3 className="text-2xl font-semibold text-white mb-2">
                    Searching for a stranger...
                </h3>
                <p className="text-gray-400 mb-8">Please wait while we find you a partner</p>

                <button
                    onClick={stopSearch}
                    className="px-6 py-3 bg-surface-light hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                    Cancel Search
                </button>
            </div>
        </div>
    );
}
