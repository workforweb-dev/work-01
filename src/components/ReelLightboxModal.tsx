import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Eye, Film, MapPin, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { ReelItem } from '../data/reels';
import { studioAudio } from '../utils/ambientAudio';
import { OptimizedPicture, toWebpPath } from './OptimizedPicture';

interface ReelLightboxModalProps {
  reel: ReelItem | null;
  onClose: () => void;
  onBookSimilar: () => void;
}

export function ReelLightboxModal({ reel, onClose, onBookSimilar }: ReelLightboxModalProps) {
  const [playing, setPlaying] = useState(true);
  const [audioOn, setAudioOn] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!reel) return;
    setPlaying(true);
    setAudioOn(false);
    setVideoError(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      studioAudio.stop();
    };
  }, [reel, onClose]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !reel?.videoSrc || videoError) return;
    videoEl.muted = !audioOn;
    if (playing) {
      videoEl.play().catch(() => {
        // Autoplay may be blocked by browser policy until interaction
      });
    } else {
      videoEl.pause();
    }
  }, [playing, audioOn, reel?.videoSrc, videoError]);

  if (!reel) return null;

  const toggleAudio = () => {
    setAudioOn((prev) => {
      const next = !prev;
      if (next) {
        studioAudio.start(reel.id, reel.audioTempoBpm);
      } else {
        studioAudio.stop();
      }
      return next;
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-reel-title"
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/72 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel relative my-auto w-full max-w-3xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reel preview"
          className="glass-btn-subtle absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-stretch">
          {/* Vertical 9:16 Cinema Frame */}
          <div
            className="relative mx-auto w-[220px] sm:w-[260px] overflow-hidden rounded-2xl border border-white/20 bg-zinc-950"
            style={{ aspectRatio: '9 / 16' }}
          >
            {reel.videoSrc && !videoError ? (
              <video
                ref={videoRef}
                src={reel.videoSrc}
                poster={toWebpPath(reel.imageSrc) ?? reel.imageSrc}
                playsInline
                loop
                muted={!audioOn}
                autoPlay={playing}
                preload="metadata"
                onError={() => setVideoError(true)}
                aria-label={reel.title}
                className={`h-full w-full object-cover ${reel.cropPosition}`}
              />
            ) : (
              <OptimizedPicture
                src={reel.imageSrc}
                alt={reel.title}
                width={360}
                height={640}
                loading="eager"
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${reel.cropPosition} transition-transform duration-[4000ms] ${
                  playing ? 'scale-105' : 'scale-100'
                }`}
              />
            )}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${reel.accentOverlay}`}
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause reel' : 'Play reel'}
                className="glass-btn-subtle flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/[0.22] cursor-pointer"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={audioOn ? 'Mute reel audio' : 'Unmute reel audio'}
                className={`flex h-10 px-3.5 items-center gap-1.5 rounded-full text-xs font-medium cursor-pointer ${
                  audioOn
                    ? 'glass-btn border-white/40 text-white'
                    : 'glass-btn-subtle text-zinc-100'
                }`}
              >
                {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{audioOn ? 'Sound On' : 'Muted'}</span>
              </button>
            </div>
          </div>

          {/* Reel Production Metadata */}
          <div className="flex flex-col justify-between py-1">
            <div>
              <div className="text-xs font-medium text-violet-300 uppercase tracking-wider">
                {reel.categoryId} Production
              </div>
              <h3
                id="lightbox-reel-title"
                className="mt-2 text-2xl sm:text-3xl font-semibold text-white"
              >
                {reel.title}
              </h3>
              <p className="mt-1 font-serif italic text-base text-zinc-300">{reel.client}</p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="glass-inset rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300/85">
                    <Eye className="w-3.5 h-3.5 text-violet-200" />
                    <span>Total Reach</span>
                  </div>
                  <div className="mt-1 text-lg font-semibold text-white tabular-nums">
                    {reel.views}
                  </div>
                </div>
                <div className="glass-inset rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300/85">
                    <Film className="w-3.5 h-3.5 text-violet-200" />
                    <span>Capture Spec</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">{reel.fps}</div>
                </div>
                <div className="glass-inset rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300/85">
                    <MapPin className="w-3.5 h-3.5 text-violet-200" />
                    <span>Location</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">{reel.location}</div>
                </div>
                <div className="glass-inset rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300/85">
                    <Calendar className="w-3.5 h-3.5 text-violet-200" />
                    <span>Color Grade</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">{reel.gradeTone}</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookSimilar();
                }}
                className="glass-btn h-11 px-6 rounded-full text-white text-sm font-semibold hover:bg-white/[0.26] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                Book a Similar Shoot
              </button>
              <button
                type="button"
                onClick={onClose}
                className="glass-btn-subtle h-11 px-5 rounded-full text-sm font-medium text-zinc-200 hover:bg-white/[0.18] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
