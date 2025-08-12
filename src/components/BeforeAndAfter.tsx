import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw, MoveHorizontal } from 'lucide-react';

interface BeforeAfterVideoProps {
  beforeVideo: string;
  afterVideo: string;
  title?: string;
  className?: string;
}

export const BeforeAfterVideo = ({
  beforeVideo,
  afterVideo,
  title = "Before & After Comparison",
  className = ""
}: BeforeAfterVideoProps) => {
  const [sliderValue, setSliderValue] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const beforeVideoRef = useRef<HTMLVideoElement>(null);
  const afterVideoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    const before = beforeVideoRef.current;
    const after = afterVideoRef.current;
    if (!before || !after) return;
    if (isPlaying) {
      before.pause();
      after.pause();
    } else {
      before.play();
      after.play();
    }
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    const playVideos = async () => {
      try {
        await beforeVideoRef.current?.play();
        await afterVideoRef.current?.play();
        setIsPlaying(true);
      } catch (err) {
        console.error("Autoplay failed:", err);
      }
    };
    playVideos();
  }, []);

  const toggleMute = () => {
    const before = beforeVideoRef.current;
    const after = afterVideoRef.current;
    if (!before || !after) return;

    before.muted = !isMuted;
    after.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const restart = () => {
    const before = beforeVideoRef.current;
    const after = afterVideoRef.current;
    if (!before || !after) return;

    before.currentTime = 0;
    after.currentTime = 0;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const container = e.currentTarget.getBoundingClientRect();

    const onMove = (moveEvent: MouseEvent) => {
      const newX = moveEvent.clientX - container.left;
      const percentage = (newX / container.width) * 100;
      setSliderValue(Math.max(0, Math.min(100, percentage)));
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  return (
    <div className="w-full bg-gray-50 py-12 px-4">
      <div className={`relative w-full max-w-5xl mx-auto ${className}`}>
        {/* Title */}
        <div className="mb-6 text-center">
          {/* <h2 className="text-4xl font-extrabold bg-clip-text text-transparent drop-shadow-lg">
            {title}
          </h2> */}
        </div>

        {/* Video Container */}
        <div
          className="relative rounded-2xl overflow-hidden border-4 border-orange-500 shadow-[0_0_40px_rgba(249,115,22,0.4)]"
          style={{ aspectRatio: '16/9' }}
          onMouseDown={handleMouseDown}
        >
          {/* Before Video */}
          <video
            ref={beforeVideoRef}
            src={beforeVideo}
            className="absolute inset-0 w-full h-full object-cover"
            muted={isMuted}
            playsInline
            autoPlay 
            loop
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={(e) => console.error('Before video error:', e)}
            onLoadStart={() => console.log('Before video loading started')}
            onLoadedData={() => console.log('Before video loaded successfully')}
          />

          {/* After Video */}
          <video
            ref={afterVideoRef}
            src={afterVideo}
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              clipPath: `polygon(${sliderValue}% 0%, 100% 0%, 100% 100%, ${sliderValue}% 100%)`,
            }}
            muted={isMuted}
            playsInline
            loop
            autoPlay 
            onError={(e) => console.error('After video error:', e)}
            onLoadStart={() => console.log('After video loading started')}
            onLoadedData={() => console.log('After video loaded successfully')}
          />

          {/* Divider Line with Glow */}
          <div
            className="absolute top-0 bottom-0 w-[3px] bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.8)] z-10"
            style={{ left: `${sliderValue}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute top-1/2 left-1/2 w-12 h-12 bg-orange-500/90 border-2 border-white text-white rounded-full shadow-lg flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 cursor-col-resize backdrop-blur-sm hover:scale-110 transition-transform">
              <MoveHorizontal className="w-6 h-6" />
            </div>
          </div>

          {/* Before Badge */}
          <div className="absolute top-4 left-4 z-20">
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white text-sm px-4 py-1 rounded-full font-semibold shadow-md border border-orange-500/50">
              Before
            </div>
          </div>

          {/* After Badge */}
          <div className="absolute top-4 right-4 z-20">
            <div className="bg-gradient-to-r from-orange-500 to-yellow-400 text-black text-sm px-4 py-1 rounded-full font-semibold shadow-md">
              After
            </div>
          </div>

          {/* Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30">
            <div className="flex gap-4 bg-black/40 backdrop-blur-md p-3 rounded-full border border-orange-500/40 shadow-lg">
              <button
                onClick={togglePlay}
                className="p-2 rounded-full hover:bg-orange-500/30 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white" />
                )}
              </button>
              <button
                onClick={restart}
                className="p-2 rounded-full hover:bg-orange-500/30 transition-colors"
              >
                <RotateCcw className="w-5 h-5 text-white" />
              </button>
              <button
                onClick={toggleMute}
                className="p-2 rounded-full hover:bg-orange-500/30 transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5 text-white" />
                ) : (
                  <Volume2 className="w-5 h-5 text-white" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
