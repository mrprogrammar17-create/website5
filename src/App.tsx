/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, CSSProperties } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Gift, 
  Sparkles, 
  Cake, 
  Calendar,
  X,
  ChevronRight,
  Maximize2,
  Info
} from "lucide-react";
import { MusicBox } from "./audio";

import photo1 from "./assets/girl.jpg";
import photo2 from "./assets/girl2.jpg";
import photo3 from "./assets/girl3.jpg";
import photo4 from "./assets/girl4.jpg";
import photo5 from "./assets/birthday-1.svg";
import photo6 from "./assets/birthday-2.svg";
import photo7 from "./assets/birthday-3.svg";
import photo8 from "./assets/birthday-4.svg";


// Static floating heart & sparkle particles config.
// Generated once with fixed parameters so they're stable and performant.
const FLOATING_PARTICLES = Array.from({ length: 24 }).map((_, i) => ({
  id: i,
  left: `${5 + Math.random() * 90}%`,
  delay: `${Math.random() * 8}s`,
  duration: `${10 + Math.random() * 15}s`,
  size: 15 + Math.random() * 25,
  driftX: `${-30 + Math.random() * 60}px`,
  driftAngle: `${180 + Math.random() * 270}deg`,
  color: [
    "rgba(244, 143, 177, 0.5)", // soft pink
    "rgba(240, 98, 146, 0.4)",  // hot pink
    "rgba(255, 128, 171, 0.5)",  // bright pink
    "rgba(255, 205, 210, 0.6)",  // very pastel pink
    "rgba(255, 235, 238, 0.7)",  // pink-white glow
  ][i % 5],
  type: i % 3 === 0 ? "sparkle" : i % 3 === 1 ? "heart" : "star",
}));

// Images data with captions, custom rotatations, styles and fail fallbacks
interface PolaroidPhoto {
  id: number;
  src: string;
  fallback: string;
  caption: string;
  date: string;
  rotation: string;
  description: string;
  filterClass: string;
  fitClass?: string;
}

const POLAROID_PHOTOS: PolaroidPhoto[] = [
  {
    id: 0,
    src: photo1,
    fallback: photo1,
    caption: "Birthday Star 🌟",
    date: "Special Wish",
    rotation: "-rotate-2 hover:-rotate-1",
    description: "A warm birthday portrait captured in a glowing moment of celebration and joy.",
    filterClass: "brightness-[1.02]",
    fitClass: "object-contain"
  },
  {
    id: 1,
    src: photo2,
    fallback: photo2,
    caption: "Special Birthday Portrait 🌟",
    date: "Captured Moment",
    rotation: "rotate-3 hover:rotate-2",
    description: "This card now shows the image you just added as photo 2.",
    filterClass: "brightness-[1.02]",
    fitClass: "object-contain"
  },
  {
    id: 2,
    src: photo3,
    fallback: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop",
    caption: "Rose Glow 🌸",
    date: "Joyful Day",
    rotation: "-rotate-1 hover:rotate-1",
    description: "A gentle blush-toned photo that feels like a soft birthday wish.",
    filterClass: "brightness-[1.05] saturate-[1.05]"
  },
  {
    id: 3,
    src: photo4,
    fallback: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=600&auto=format&fit=crop",
    caption: "Classic Love 🖤, HEY KUCH YAAD AYA",
    date: "Timeless Charm",
    rotation: "rotate-2 hover:rotate-3",
    description: "Elegant black-and-white inspiration with a vintage glow.",
    filterClass: ""
  },


];

// Burst physics particle definition
interface BurstParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  type: "heart" | "circle" | "sparkle";
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PolaroidPhoto | null>(null);
  const [imageErrorPaths, setImageErrorPaths] = useState<Record<number, boolean>>({});
  const [burstParticles, setBurstParticles] = useState<BurstParticle[]>([]);

  const musicBoxRef = useRef<MusicBox | null>(null);
  const audioInitialized = useRef(false);
  const burstAnimationId = useRef<number | null>(null);

  // Set up procedural music box
  useEffect(() => {
    if (!musicBoxRef.current) {
      musicBoxRef.current = new MusicBox();
    }
    return () => {
      musicBoxRef.current?.stop();
    };
  }, []);

  // Update audio context status
  const handleMusicToggle = () => {
    if (!musicBoxRef.current) return;
    
    if (isPlaying) {
      musicBoxRef.current.stop();
      setIsPlaying(false);
      setIsMuted(true);
    } else {
      musicBoxRef.current.play(() => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
      setIsMuted(false);
    }
  };

  // Triggers professional confetti explosion using state tick
  const triggerBurst = () => {
    // Generate 65 high-fidelity particles at screen center
    const colors = [
      "#f48fb1", "#f06292", "#ff80ab", "#ff4081", "#f8bbd0", 
      "#ffccd5", "#ffb3c6", "#e91e63", "#f50057", "#ffeb3b"
    ];
    const types: ("heart" | "circle" | "sparkle")[] = ["heart", "circle", "sparkle"];

    const newParticles: BurstParticle[] = Array.from({ length: 65 }).map((_, i) => {
      // Circle velocity vector
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      return {
        id: Date.now() + i,
        x: window.innerWidth / 2,
        y: window.innerHeight / 2 - 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // upward initial push
        color: colors[i % colors.length],
        size: 8 + Math.random() * 12,
        type: types[i % types.length],
        rotation: Math.random() * 360,
        rotationSpeed: -10 + Math.random() * 20,
        opacity: 1
      };
    });

    setBurstParticles(newParticles);
  };

  // Physics animation loop for confetti burst
  useEffect(() => {
    if (burstParticles.length === 0) return;

    const tick = () => {
      setBurstParticles((prev) => {
        const next = prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.18, // Gravity strength
            vx: p.vx * 0.98, // Air drag
            rotation: p.rotation + p.rotationSpeed,
            opacity: p.opacity - 0.012 // Fade duration
          }))
          .filter((p) => p.opacity > 0 && p.y < window.innerHeight + 50);

        if (next.length > 0) {
          burstAnimationId.current = requestAnimationFrame(tick);
        } else {
          burstAnimationId.current = null;
        }
        return next;
      });
    };

    burstAnimationId.current = requestAnimationFrame(tick);

    return () => {
      if (burstAnimationId.current) {
        cancelAnimationFrame(burstAnimationId.current);
      }
    };
  }, [burstParticles.length]);

  // Main gift opening handler
  const handleOpenGift = () => {
    if (isOpening || isOpen) return;
    setIsOpening(true);

    // Play music automatically (if muted trigger play)
    if (musicBoxRef.current && !isPlaying && !isMuted) {
      musicBoxRef.current.play(() => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }

    // Trigger sweet confetti particle burst
    triggerBurst();

    // Smooth timing for lid flying off before content screen shows
    setTimeout(() => {
      setIsOpen(true);
      setIsOpening(false);
    }, 1200);
  };

  // Replay surprise reset
  const handleReplay = () => {
    setIsOpen(false);
    setIsOpening(false);
    setBurstParticles([]);
    
    // Quick stop and re-queue music track for maximum punch
    if (musicBoxRef.current) {
      musicBoxRef.current.stop();
      if (!isMuted) {
        setTimeout(() => {
          musicBoxRef.current?.play(() => setIsPlaying(false));
          setIsPlaying(true);
        }, 300);
      } else {
        setIsPlaying(false);
      }
    }
  };

  const handleImageError = (id: number) => {
    setImageErrorPaths((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-tr from-rose-50 via-pink-100 to-rose-100 overflow-x-hidden font-sans text-gray-800">
      
      {/* Decorative Floating Glitter Background (CSS Driven) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        {FLOATING_PARTICLES.map((particle) => (
          <div
            key={particle.id}
            className="absolute opacity-0"
            style={{
              left: particle.left,
              bottom: "0px",
              animation: `floatUp ${particle.duration} linear infinite`,
              animationDelay: particle.delay,
              "--drift-x": particle.driftX,
              "--drift-angle": particle.driftAngle,
            } as CSSProperties}
          >
            {particle.type === "heart" && (
              <Heart
                size={particle.size}
                fill={particle.color}
                color="transparent"
                style={{ filter: "blur(0.5px)" }}
              />
            )}
            {particle.type === "sparkle" && (
              <Sparkles
                size={particle.size * 0.8}
                color={particle.color}
                fill={particle.color}
              />
            )}
            {particle.type === "star" && (
              <div 
                className="rounded-full bg-white animate-pulse" 
                style={{ 
                  width: `${particle.size * 0.4}px`, 
                  height: `${particle.size * 0.4}px`,
                  backgroundColor: particle.color,
                  filter: "blur(1px)"
                }} 
              />
            )}
          </div>
        ))}
      </div>

      {/* Floating Canvas Confetti Particles (Fitted Dynamic State) */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {burstParticles.map((p) => (
          <div
            key={p.id}
            className="absolute"
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              transform: `translate(-50%, -50%) rotate(${p.rotation}deg)`,
              opacity: p.opacity,
            }}
          >
            {p.type === "heart" ? (
              <Heart size={p.size} fill={p.color} color={p.color} />
            ) : p.type === "sparkle" ? (
              <Sparkles size={p.size} fill={p.color} color={p.color} />
            ) : (
              <div
                className="rounded-full"
                style={{
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Floating Header UI */}
      <header className="relative z-20 flex justify-between items-center px-6 py-4 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <div className="w-10 h-10 rounded-full bg-pink-200/60 backdrop-blur-md flex items-center justify-center border border-pink-300/40 shadow-xs">
            <span className="text-xl">🌸</span>
          </div>
          <span className="font-serif tracking-widest text-pink-600 font-semibold text-sm uppercase">Pink Surprises</span>
        </motion.div>

        {/* Music Controls */}
        <motion.div 
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          {isPlaying && (
            <span className="text-xs text-pink-500 font-mono tracking-wider animate-pulse hidden sm:inline-block bg-white/40 px-2 py-1 rounded-full backdrop-blur-xs border border-pink-200/50">
              ♫ Playing Music Box
            </span>
          )}
          <button
            id="toggle-music-btn"
            onClick={handleMusicToggle}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
              isPlaying 
                ? "bg-pink-400 hover:bg-pink-500 text-white animate-pulse" 
                : "bg-white hover:bg-pink-50 text-pink-500 border border-pink-200"
            }`}
            title={isPlaying ? "Mute Background Music" : "Play Happy Birthday Instrumental"}
          >
            {isPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </motion.div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[calc(100vh-120px)]">
        
        <AnimatePresence mode="wait">
          {!isOpen ? (
            /* --- STATE A: UNOPENED SURPRISE WRAPPER --- */
            <motion.div
              key="hero-stage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40, scale: 0.95 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex flex-col items-center justify-center max-w-lg w-full text-center space-y-10 py-6"
            >
              
              {/* Header Titles */}
              <div className="space-y-3">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-block bg-pink-200/40 text-pink-700 text-xs px-4 py-1.5 rounded-full border border-pink-300/30 backdrop-blur-xs font-semibold tracking-wider uppercase mb-1"
                >
                  ✨ You have received a package ✨
                </motion.div>
                <h1 className="font-cursive text-6xl sm:text-7xl text-pink-600 drop-shadow-sm select-none">
                  A Gorgeous Surprise
                </h1>
                <p className="text-gray-500 font-sans tracking-wide text-sm sm:text-base max-w-xs sm:max-w-md mx-auto">
                  An animated keepsake box wrapped with digital gold ribbons and romantic pink sparkles. Open it to unlock the secret wishes!
                </p>
              </div>

              {/* Geometric Interactive 3D Gift Box Layout */}
              <div className="relative h-64 w-64 flex items-center justify-center group my-4">
                
                {/* Visual Glow Radial behind */}
                <div className="absolute inset-0 bg-pink-300/20 rounded-full blur-3xl scale-110 pointer-events-none group-hover:bg-pink-400/30 transition-colors duration-500" />

                {/* Sparkling dots revolving around box */}
                <div className="absolute -top-4 -left-4 animate-sparkle delay-100 text-pink-400">⚡</div>
                <div className="absolute -bottom-2 -right-4 animate-sparkle delay-700 text-pink-400 text-xl">✨</div>
                <div className="absolute top-2/3 -left-8 animate-sparkle delay-300 text-pink-300 text-2xl">✿</div>
                <div className="absolute top-1/4 -right-8 animate-sparkle delay-500 text-rose-400 text-lg">💖</div>

                {/* Animated Gift Box Compound */}
                <motion.div
                  id="gift-box-wrapper"
                  className={`relative w-48 h-48 cursor-pointer select-none ${
                    isOpening ? "" : "hover:[animation:boxShake_1s_infinite]"
                  }`}
                  onClick={handleOpenGift}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  
                  {/* LID (Top Lid) - Separated for lift-off */}
                  <motion.div
                    id="gift-box-lid"
                    className="absolute top-0 left-0 right-0 h-14 bg-gradient-to-b from-pink-300 to-pink-400 rounded-t-lg z-30 border-b border-pink-400/45 shadow-md flex justify-center items-center"
                    style={{ transformOrigin: "bottom right" }}
                    animate={isOpening ? {
                      y: -120,
                      x: 60,
                      rotate: 35,
                      opacity: 0,
                      scale: 0.9
                    } : { y: 0, x: 0, rotate: 0, opacity: 1, scale: 1 }}
                    transition={{ duration: 1.1, ease: [0.25, 1, 0.5, 1] }}
                  >
                    {/* Lid Ribbon Horizontal */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-8 bg-amber-200/90 shadow-inner" />
                    {/* Golden Ribbon Trim */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-2.5 bg-amber-300/80" />

                    {/* Cute Bow (Top element of lid) */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-8 z-40">
                      {/* Left Loop */}
                      <div className="absolute left-1 top-0 w-8 h-8 rounded-full border-4 border-amber-300 bg-amber-200/95 -rotate-45 origin-bottom-right shadow-xs" />
                      {/* Right Loop */}
                      <div className="absolute right-1 top-0 w-8 h-8 rounded-full border-4 border-amber-300 bg-amber-200/95 rotate-45 origin-bottom-left shadow-xs" />
                      {/* Knot */}
                      <div className="absolute left-1/2 top-3 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-300 border-2 border-amber-100 shadow-xs" />
                      {/* Small Ribbons Hang */}
                      <div className="absolute top-6 left-5 w-2.5 h-6 bg-amber-200 border border-amber-300 -rotate-12 rounded-b-sm" />
                      <div className="absolute top-6 right-5 w-2.5 h-6 bg-amber-200 border border-amber-300 rotate-12 rounded-b-sm" />
                    </div>
                  </motion.div>

                  {/* BOX BODY (Lower section) */}
                  <div
                    id="gift-box-body"
                    className="absolute bottom-0 left-2 right-2 top-11 bg-gradient-to-r from-pink-400 via-pink-400 to-pink-500 rounded-b-lg border border-pink-500/30 z-10 shadow-lg flex items-center justify-center overflow-hidden"
                  >
                    {/* Glossy spotlight reflection overlay */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />

                    {/* Vertical Gold Ribbon */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-7 bg-amber-200/90 shadow-xs" />
                    <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-2 bg-amber-300/80" />

                    {/* Front Heart Jewel Detail */}
                    <motion.div 
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full p-2 shadow-md z-20"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Heart size={20} fill="#f43f5e" className="text-pink-500" />
                    </motion.div>

                    {/* Confetti specs pre-rendered inside */}
                    <div className="absolute bottom-2 left-4 w-2 h-2 rounded-full bg-rose-200 opacity-60" />
                    <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-yellow-200 opacity-60" />
                  </div>

                </motion.div>
              </div>

              {/* Centered Glowing Button */}
              <div className="flex flex-col items-center space-y-3">
                <button
                  id="open-gift-btn"
                  onClick={handleOpenGift}
                  disabled={isOpening}
                  className="px-10 py-4 font-sans text-lg font-semibold tracking-wider text-pink-600 bg-white hover:bg-rose-50 rounded-full border-2 border-pink-300/50 hover:border-pink-400 shadow-lg transition-all duration-300 cursor-pointer animate-glow-pink hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-2"
                >
                  <span>{isOpening ? "Unwrapping..." : "Open Gift"}</span>
                  <span className="text-xl">🎀</span>
                </button>
                <p className="text-xs text-pink-500/80 font-mono tracking-widest uppercase">
                  ✨ Click box or button to open ✨
                </p>
              </div>

            </motion.div>
          ) : (
            /* --- STATE B: CONTENT REVEAL SCREEN (Birthday message + Polaroid grid) --- */
            <motion.div
              key="content-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="w-full space-y-12 py-4"
            >
              
              {/* Special Day Header */}
              <div className="text-center space-y-6 max-w-2xl mx-auto relative px-4">
                
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-8 pointer-events-none select-none text-rose-300 opacity-20">
                  <Cake size={160} />
                </div>

                <div className="relative z-10 space-y-3">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 bg-pink-100 text-pink-700 text-xs px-5 py-2 rounded-full border border-pink-200 backdrop-blur-md font-bold tracking-widest uppercase"
                  >
                    <Calendar size={14} className="text-pink-500" />
                    <span>5 June</span>
                  </motion.div>

                  <h1 className="font-serif text-4xl sm:text-6xl text-gray-900 tracking-tight leading-tight select-none">
                    🎉 Special Day – <span className="font-cursive text-pink-500 text-5s md:text-7xl block sm:inline">5 June</span> 🎉
                  </h1>
                </div>

                {/* Wish Message Section */}
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.7 }}
                  className="relative bg-white/70 backdrop-blur-lg rounded-3xl p-6 sm:p-8 border border-pink-200/50 shadow-xl max-w-xl mx-auto overflow-hidden animate-float-bubble"
                >
                  {/* Backdrop glowing hearts */}
                  <div className="absolute top-2 right-2 opacity-5 text-pink-600"><Heart size={80} fill="currentColor" /></div>
                  <div className="absolute bottom-2 left-2 opacity-5 text-pink-600"><Heart size={60} fill="currentColor" /></div>

                  <div className="relative z-10 space-y-4 text-left text-base sm:text-lg">
                    <p className="font-serif text-2xl sm:text-4xl text-gray-800 leading-relaxed italic">
                      🎀💭✨ HAPPY BIRTHDAY, OVERTHINKER GIRL! ✨💭🎀
                    </p>

                    <p className="text-gray-800">
                      💖🌸 Today is not just another day — it's the special day of my favorite <strong>OverThinker Girl</strong>, someone truly unique, kind, beautiful, and unforgettable! 🌸💖
                    </p>

                    <p className="text-gray-800">
                      🥳🎁 On this beautiful day, I wish you endless happiness, countless smiles, and all the success your heart desires. May every moment of your life be filled with love ❤️, laughter 😄, peace 🕊️, and wonderful memories 📸✨.
                    </p>

                    <p className="text-gray-800">
                      🌷 May your dreams grow bigger 🚀, your worries become smaller 🍃, and your heart remain as beautiful as it is today 💕. You deserve all the joy this world has to offer because you bring so much brightness and positivity wherever you go 🌞🌈.
                    </p>

                    <p className="text-gray-800">
                      💭💕 And to my sweet OverThinker Girl, I hope you stop worrying about things that steal your peace. May your mind find comfort, your heart find happiness, and your days be filled with positivity and beautiful surprises. 🌸✨
                    </p>

                    <p className="text-gray-800">
                      🎀 May this year bring you exciting adventures 🌍, amazing opportunities ⭐, good health 🍀, true friendships 🤝, and countless reasons to smile every single day 😊💫.
                    </p>

                    <p className="text-gray-800">
                      🎂🍰 Blow out your candles, make your wishes, and enjoy every second of your special day because today is all about YOU! 🎉🎊
                    </p>

                    <p className="text-gray-800">
                      💝 Thank you for being such a wonderful person. Your kindness, strength, and beautiful soul inspire everyone around you 🌹✨.
                    </p>

                    <p className="text-gray-800">
                      🥺💖 I'm sorry for any mistakes, misunderstandings, or moments that may have hurt you. If I ever made you feel upset, please forgive me. 🙏💕 On your special day, I only want to see you smiling and happy. 😊🌷
                    </p>

                    <p className="font-hand text-3xl sm:text-5xl text-pink-600 tracking-wide font-medium">
                      🎂🎁🎉 May your day be as beautiful, bright, and amazing as you are! 🎉🎁🎂
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Interactive Polaroid Image Grid (4 pics with slide & tilt animation) */}
              <div className="space-y-6 max-w-5xl mx-auto px-4">
                
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-pink-200/50 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl animate-spin" style={{ animationDuration: "12s" }}>💫</span>
                    <h2 className="font-serif font-semibold text-xl text-gray-800">Sweet Memories Gallery</h2>
                  </div>
                  <span className="text-xs text-pink-500 tracking-wide font-mono bg-pink-100/50 px-3 py-1 rounded-full border border-pink-200/30">
                    💡 Click any Photo to zoom & read detail
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
                  {POLAROID_PHOTOS.map((photo, index) => {
                    const isFailed = imageErrorPaths[photo.id];
                    return (
                      <motion.div
                        key={photo.id}
                        initial={{ opacity: 0, y: 30, rotate: 0 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ 
                          delay: 0.3 + index * 0.15,
                          duration: 0.6,
                          type: "spring",
                          stiffness: 70
                        }}
                        className={`bg-white p-4 pb-6 rounded-xs shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 cursor-pointer transform ${photo.rotation} select-none group flex flex-col justify-between`}
                        onClick={() => setSelectedPhoto(photo)}
                        style={{ "--init-tilt": photo.rotation.includes("-") ? "-2deg" : "2deg" } as CSSProperties}
                        whileHover={{ scale: 1.05, zIndex: 30, rotate: 0 }}
                      >
                        {/* Polaroid Photo Frame */}
                        <div className="relative w-full aspect-[3/4] bg-neutral-100 overflow-hidden border border-neutral-200/60 rounded-xs mb-4">
                          
                          {/* Image Hover Zoom Overlay */}
                          <div className="absolute inset-0 bg-pink-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex items-center justify-center">
                            <div className="p-2 bg-white/90 rounded-full shadow-md text-pink-500 scale-90 group-hover:scale-100 transition-transform duration-300">
                              <Maximize2 size={16} />
                            </div>
                          </div>

                          <img
                            src={isFailed ? photo.fallback : photo.src}
                            alt={photo.caption}
                            className={`w-full h-full ${photo.fitClass ?? "object-cover"} select-none transition-transform duration-700 ease-out group-hover:scale-105 ${photo.filterClass}`}
                            referrerPolicy="no-referrer"
                            onError={() => handleImageError(photo.id)}
                          />

                          {/* Top Tape decoration */}
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-14 h-4 bg-pink-200/40 backdrop-blur-xs shadow-xs border-r border-l border-pink-300/20 rotate-2 select-none pointer-events-none" />

                          {/* Index indicators */}
                          <div className="absolute bottom-2 right-2 bg-black/50 text-white font-mono text-[10px] px-2 py-0.5 rounded-full z-10 backdrop-blur-xs">
                            📸 {index + 1}/4
                          </div>
                        </div>

                        {/* Polaroid Caption bottom note */}
                        <div className="text-center pt-1 flex flex-col justify-center items-center min-h-[50px]">
                          <p className="font-hand text-xl sm:text-2xl text-pink-600 font-bold leading-tight truncate w-full px-1">
                            {photo.caption}
                          </p>
                          <span className="font-mono text-[10px] text-gray-400 tracking-widest uppercase mt-1">
                            {photo.date}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Footer & Actions Block */}
              <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 pt-10 px-4">
                
                {/* Replay Button */}
                <button
                  id="replay-anim-btn"
                  onClick={handleReplay}
                  className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-rose-50 text-pink-500 hover:text-pink-600 border border-pink-200 hover:border-pink-300 rounded-full font-semibold shadow-md inline-flex items-center justify-center gap-2 transition-all duration-300 active:scale-95"
                >
                  <RotateCcw size={16} />
                  <span>Replay Surprise</span>
                </button>

                {/* Love Note Indicator */}
                <div className="flex items-center gap-2 bg-pink-200/30 border border-pink-300/30 px-5 py-3 rounded-full backdrop-blur-xs">
                  <span className="text-pink-500 text-lg animate-bounce">💖</span>
                  <span className="text-xs text-pink-700 font-medium font-serif tracking-wider">
                    "Every day is a celebration with you."
                  </span>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Polaroid Detailed Fullscreen Modal Zoom Layer */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            id="photo-zoom-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-rose-950/45 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full relative border border-pink-100 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Close Button top corner */}
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors z-20"
                title="Close Zoom"
              >
                <X size={18} />
              </button>

              {/* Photo top box */}
              <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden border-b border-pink-100 flex-shrink-0">
                <img
                  src={imageErrorPaths[selectedPhoto.id] ? selectedPhoto.fallback : selectedPhoto.src}
                  alt={selectedPhoto.caption}
                  className={`w-full h-full ${selectedPhoto.fitClass ?? "object-cover"} ${selectedPhoto.filterClass}`}
                  referrerPolicy="no-referrer"
                />
                
                {/* Floating caption chip */}
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-xs px-4 py-1.5 rounded-full border border-pink-200 shadow-sm z-10 text-xs font-mono font-bold text-pink-600 uppercase tracking-widest">
                  {selectedPhoto.date}
                </div>
              </div>

              {/* Content bottom box */}
              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <h3 className="font-hand text-3xl text-pink-600 font-bold leading-tight">
                    {selectedPhoto.caption}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-semibold uppercase tracking-wider">
                    <span>Keepsake Snapshot</span>
                    <span className="w-1 h-1 rounded-full bg-pink-300" />
                    <span>Memory #{selectedPhoto.id + 1}</span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed font-sans bg-rose-50/50 p-4 rounded-2xl border border-pink-100/40 italic">
                  {selectedPhoto.description}
                </p>

                <div className="flex items-center justify-end">
                  <button
                    onClick={() => setSelectedPhoto(null)}
                    className="px-6 py-2 bg-pink-100 hover:bg-pink-100 text-pink-600 font-semibold rounded-full border border-pink-200/80 text-xs transition-colors"
                  >
                    Close Keepsake
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sweet small footer brand mark */}
      <footer className="relative z-10 w-full text-center py-6 border-t border-pink-200/20 mt-12 bg-white/20 backdrop-blur-xs">
        <p className="font-mono text-[10px] text-pink-500/70 tracking-widest uppercase">
          Crafted with love & sparkles • Happy Birthday 🌸
        </p>
      </footer>
    </div>
  );
}
