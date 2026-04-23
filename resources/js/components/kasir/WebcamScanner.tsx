// resources/js/Components/Kasir/WebcamScanner.tsx
import { BrowserMultiFormatReader } from '@zxing/library';
import { AlertCircle, Camera } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';

export default function WebcamScanner({
    onScan,
}: {
    onScan: (code: string) => void;
}) {
    const webcamRef = useRef<Webcam>(null);
    const [isScanning, setIsScanning] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [selectedDevice, setSelectedDevice] = useState<string>('');

    useEffect(() => {
        // Initialize scanner
        const codeReader = new BrowserMultiFormatReader();

        const scan = () => {
            if (!webcamRef.current?.video) return;

            try {
                codeReader.decodeFromVideoDevice(
                    selectedDevice,
                    webcamRef.current.video,
                    (result, err) => {
                        if (result) {
                            setIsScanning(false);
                            onScan(result.getText());
                        }
                        if (err && !(err instanceof ZXing.NotFoundException)) {
                            setError(err.message);
                        }
                    },
                );
            } catch (err) {
                setError('Failed to start scanner');
            }
        };

        if (isScanning) scan();

        return () => codeReader.reset();
    }, [isScanning, selectedDevice]);

    return (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-4">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    <h3 className="font-semibold">Scan Barcode Member</h3>
                </div>
                <button
                    onClick={() => setIsScanning(!isScanning)}
                    className="rounded bg-blue-500 px-3 py-1 text-white"
                >
                    {isScanning ? 'Stop Scan' : 'Start Scan'}
                </button>
            </div>

            <div className="relative">
                <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{
                        deviceId: selectedDevice,
                        facingMode: 'environment',
                    }}
                    className="h-64 w-full rounded object-cover"
                />
                {isScanning && (
                    <div className="absolute inset-0 animate-pulse border-2 border-orange-500"></div>
                )}
            </div>

            {error && (
                <div className="mt-4 flex items-center gap-2 rounded bg-red-50 p-3 text-red-700">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}
        </div>
    );
}
