import React, { useEffect, useRef } from 'react';

interface VoiceVisualizerProps {
  stream: MediaStream | null;
  isListening: boolean;
}

export const VoiceVisualizer = ({ stream, isListening }: VoiceVisualizerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!stream || !isListening || !canvasRef.current) return;

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const ctx = audioContextRef.current;
    if (!ctx) return; // Should not happen

    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');

    analyserRef.current = ctx.createAnalyser();
    sourceRef.current = ctx.createMediaStreamSource(stream);
    sourceRef.current.connect(analyserRef.current);

    analyserRef.current.fftSize = 256;
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let phase = 0;

    const draw = () => {
        if (!canvasCtx) return;

        analyserRef.current?.getByteFrequencyData(dataArray);

        // Calculate average volume
        let sum = 0;
        for(let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const amplitude = (average / 256) * 100; // Scale amplitude

        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
        canvasCtx.fillStyle = 'rgba(0, 0, 0, 0)';
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Liquid Wave
        canvasCtx.beginPath();
        canvasCtx.lineWidth = 2;
        canvasCtx.strokeStyle = '#ffffff';
        canvasCtx.fillStyle = 'rgba(255, 255, 255, 0.1)';

        const width = canvas.width;
        const height = canvas.height;
        const centerY = height / 2;

        phase += 0.05 + (amplitude * 0.001); // Speed up with volume

        canvasCtx.moveTo(0, centerY);

        for (let x = 0; x < width; x++) {
            // Combine sine waves for liquid effect
            const y = centerY +
                Math.sin(x * 0.01 + phase) * (amplitude + 5) +
                Math.sin(x * 0.02 + phase * 2) * (amplitude * 0.5);

            canvasCtx.lineTo(x, y);
        }

        canvasCtx.lineTo(width, height);
        canvasCtx.lineTo(0, height);
        canvasCtx.closePath();

        canvasCtx.stroke();
        canvasCtx.fill();

        animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
        // Don't close context here if we want to reuse it, but strict cleanup is good
        // sourceRef.current?.disconnect();
        // analyserRef.current?.disconnect();
    };
  }, [stream, isListening]);

  return (
    <div className="w-full h-32 bg-black rounded-lg overflow-hidden border border-gray-900 relative">
        {!isListening && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
                Microphone Inactive
            </div>
        )}
        <canvas
            ref={canvasRef}
            width={600}
            height={128}
            className="w-full h-full"
        />
    </div>
  );
};
