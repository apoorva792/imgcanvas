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
    <div className="w-full bg-gray-50 py-15 p-5">
    <div className={`relative w-full max-w-5xl mx-auto ${className}`}>
      {/* <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold text-[#fbbd23]">{title}</h2>
      </div> */}

      <div
        className="relative rounded-2xl overflow-hidden border-4 border-[#ffffff] shadow-2xl"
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
        />

        {/* After Video with clip-path */}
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
        />

        {/* Divider Line */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-black z-10"
          style={{ left: `${sliderValue}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 w-10 h-10 bg-black text-white rounded-full shadow-lg flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 cursor-col-resize">
              < MoveHorizontal/>
          </div>
        </div>

        {/* Top Badges */}
        <div className="absolute top-4 left-4 z-20">
          <div className="bg-black/80 text-white text-sm px-3 py-1 rounded-full font-medium shadow-md">
            Before
          </div>
        </div>
        <div className="absolute top-4 right-4 z-20">
          <div className="bg-[#fbbd23]/90 text-black text-sm px-3 py-1 rounded-full font-medium shadow-md">
            After
          </div>
        </div>

        {/* Controls */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30">
          <div className="flex gap-4 bg-black/50 backdrop-blur-sm p-2 rounded-full border border-white/20">
            <button onClick={togglePlay} className="p-2">
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white" />
              )}
            </button>
            <button onClick={restart} className="p-2">
              <RotateCcw className="w-5 h-5 text-white" />
            </button>
            <button onClick={toggleMute} className="p-2">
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
