import { useEffect, useRef } from 'react';

export default function VideoPlayer({ stream, label, muted = false, mirrored = false }) {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className="relative bg-surface rounded-xl overflow-hidden aspect-video shadow-2xl">
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted={muted}
                className={`w-full h-full object-cover ${mirrored ? 'scale-x-[-1]' : ''}`}
            />

            <div className="absolute top-3 left-3 bg-black/70 px-3 py-1.5 rounded-lg">
                <span className="text-sm font-medium text-white">{label}</span>
            </div>

            {!stream && (
                <div className="absolute inset-0 flex items-center justify-center bg-surface">
                    <div className="text-center">
                        <div className="text-gray-400 text-lg">
                            {label === 'You' ? 'Camera off' : 'Waiting for partner...'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
