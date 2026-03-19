import { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

export default function VideoPlayer({ uri }: { uri: string }) {
  const [videoSrc, setVideoSrc] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let objectUrl = '';
    
    const fetchVideo = async () => {
      try {
        const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error('API key not found');

        const response = await fetch(uri, {
          method: 'GET',
          headers: {
            'x-goog-api-key': apiKey,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch video: ${response.statusText}`);
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        setVideoSrc(objectUrl);
      } catch (err: any) {
        console.error('Error fetching video:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (uri) {
      fetchVideo();
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [uri]);

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-zinc-500">
        <Loader2 className="w-8 h-8 animate-spin mb-2 text-indigo-500" />
        <span className="text-sm">Loading video...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-red-400 p-4 text-center">
        <AlertCircle className="w-8 h-8 mb-2" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  return (
    <video 
      src={videoSrc} 
      controls 
      autoPlay 
      loop 
      muted 
      className="w-full h-full object-cover"
    />
  );
}
