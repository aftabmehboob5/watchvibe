/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export type PlayerEvent = { type: 'play' | 'pause' | 'seek'; time: number; sentAt: number };

export function VideoPlayer({ videoId, onLocalEvent, incomingEvent }: { videoId: string; onLocalEvent: (event: PlayerEvent) => void; incomingEvent: PlayerEvent | null; }) {
  const playerRef = useRef<any>(null);
  const lastRemoteEvent = useRef<number>(0);

  useEffect(() => {
    const loadPlayer = () => {
      if (playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player('yt-player', {
        videoId,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (event: any) => {
            if (!playerRef.current) return;
            const now = Date.now();
            if (now - lastRemoteEvent.current < 700) return;
            if (event.data === window.YT.PlayerState.PLAYING) {
              onLocalEvent({ type: 'play', time: playerRef.current.getCurrentTime(), sentAt: now });
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              onLocalEvent({ type: 'pause', time: playerRef.current.getCurrentTime(), sentAt: now });
            }
          }
        }
      });
    };

    if (window.YT?.Player) {
      loadPlayer();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.body.appendChild(script);
    window.onYouTubeIframeAPIReady = loadPlayer;
  }, [onLocalEvent, videoId]);

  useEffect(() => {
    if (!incomingEvent || !playerRef.current) return;
    lastRemoteEvent.current = Date.now();
    if (incomingEvent.type === 'seek') {
      playerRef.current.seekTo(incomingEvent.time, true);
    }
    if (incomingEvent.type === 'play') {
      playerRef.current.seekTo(incomingEvent.time, true);
      playerRef.current.playVideo();
    }
    if (incomingEvent.type === 'pause') {
      playerRef.current.seekTo(incomingEvent.time, true);
      playerRef.current.pauseVideo();
    }
  }, [incomingEvent]);

  return <div id="yt-player" className="aspect-video w-full overflow-hidden rounded-lg" />;
}
