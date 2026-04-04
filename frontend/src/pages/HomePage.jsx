import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen, MessageSquare, Users, Download, ArrowRight,
  Star, Shield, Zap, Award, TrendingUp, Sparkles,
  ChevronRight, GraduationCap, FileText, Heart,
  Play, CheckCircle, Globe, Layers, Rocket, Eye,
  Target, Gem, Crown, Flame, Gift, Coffee
} from 'lucide-react';

/* ═══════════════════════ HOOKS ═══════════════════════ */

// Smooth scroll progress tracker
function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = (window.scrollY / scrollHeight) * 100;
      setProgress(scrolled);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return progress;
}

// Mouse position tracker for parallax
function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  return position;
}

/* ═══════════════════════ COMPONENTS ═══════════════════════ */

// Scroll Progress Bar
function ScrollProgressBar() {
  const progress = useScrollProgress();
  
  return (
    <div className="fixed top-0 left-0 right-0 h-1 z-50">
      <div 
        className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 transition-all duration-150"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

// Animated Counter with scroll trigger
function AnimatedCounter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const target = parseInt(end) || 0;
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// Trust Score Bar
const TrustBar = ({ score }) => (
  <div className="h-2.5 rounded-full bg-gradient-to-r from-slate-100 to-slate-200 overflow-hidden shadow-inner">
    <div
      className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
      style={{
        width: `${score}%`,
        background: score >= 70
          ? 'linear-gradient(90deg, #8b5cf6, #a855f7, #d946ef)'
          : score >= 40
            ? 'linear-gradient(90deg, #f59e0b, #f97316)'
            : 'linear-gradient(90deg, #ef4444, #f43f5e)',
      }}
    >
      <div className="absolute inset-0 animate-shimmer-bar" />
    </div>
  </div>
);

// 3D Tilt Card
function TiltCard({ children, className = '', intensity = 15 }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * intensity;
    const rotateY = (x - 0.5) * intensity;
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`);
    setGlare({ x: x * 100, y: y * 100, opacity: 0.2 });
  }, [intensity]);

  const handleMouseLeave = useCallback(() => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlare({ x: 50, y: 50, opacity: 0 });
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-all duration-500 ease-out ${className}`}
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      {children}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 50%)`,
        }}
      />
    </div>
  );
}

// 3D Floating Element
function Float3D({ children, className = '', delay = 0, duration = 6 }) {
  return (
    <div
      className={className}
      style={{
        animation: `float3d ${duration}s ease-in-out ${delay}s infinite`,
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </div>
  );
}

// Advanced Scroll Animation Wrapper
function ScrollReveal({ 
  children, 
  className = '', 
  delay = 0, 
  direction = 'up',
  distance = 60,
  duration = 800,
  scale = 1,
  rotate = 0,
  blur = false,
  stagger = false,
  staggerDelay = 100
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setTimeout(() => {
            setIsVisible(true);
            setHasAnimated(true);
          }, delay);
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay, hasAnimated]);

  const getInitialTransform = () => {
    const transforms = [];
    switch (direction) {
      case 'up': transforms.push(`translateY(${distance}px)`); break;
      case 'down': transforms.push(`translateY(-${distance}px)`); break;
      case 'left': transforms.push(`translateX(${distance}px)`); break;
      case 'right': transforms.push(`translateX(-${distance}px)`); break;
      case 'zoom': transforms.push(`scale(${scale})`); break;
      case 'rotate': transforms.push(`rotate(${rotate}deg)`); break;
      case 'flip': transforms.push('rotateX(90deg)'); break;
    }
    if (scale !== 1) transforms.push(`scale(${scale})`);
    if (rotate !== 0) transforms.push(`rotate(${rotate}deg)`);
    return transforms.join(' ');
  };

  return (
    <div
      ref={ref}
      className={`transition-all ease-out ${className}`}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: stagger ? `${staggerDelay}ms` : '0ms',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0) translateX(0) scale(1) rotate(0deg) rotateX(0deg)' : getInitialTransform(),
        filter: blur ? (isVisible ? 'blur(0px)' : 'blur(10px)') : 'none',
      }}
    >
      {children}
    </div>
  );
}

// Parallax Section
function ParallaxSection({ children, speed = 0.5, className = '' }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const scrolled = (window.innerHeight - rect.top) * speed * 0.1;
      setOffset(scrolled);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div style={{ transform: `translateY(${offset}px)` }}>
        {children}
      </div>
    </div>
  );
}

// Magnetic Button
function MagneticButton({ children, className = '', ...props }) {
  const buttonRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x: x * 0.3, y: y * 0.3 });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <button
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        transition: 'transform 0.3s cubic-bezier(0.33, 1, 0.68, 1)',
      }}
      {...props}
    >
      {children}
    </button>
  );
}

// Text Reveal Animation
function TextReveal({ text, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const words = text.split(' ');

  return (
    <span ref={ref} className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden"
          style={{ marginRight: '0.3em' }}
        >
          <span
            className="inline-block transition-all duration-700 ease-out"
            style={{
              transform: isVisible ? 'translateY(0)' : 'translateY(100%)',
              opacity: isVisible ? 1 : 0,
              transitionDelay: `${delay + i * 80}ms`,
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

// Gradient Orb Background
function GradientOrbs() {
  const mousePos = useMousePosition();
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      {/* Primary orbs */}
      <div 
        className="absolute w-[800px] h-[800px] rounded-full blur-3xl opacity-30 animate-orb-1"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-20%',
          left: '-10%',
          transform: `translate(${mousePos.x * 20}px, ${mousePos.y * 20}px)`,
          transition: 'transform 0.5s ease-out',
        }}
      />
      <div 
        className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-25 animate-orb-2"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          top: '40%',
          right: '-15%',
          transform: `translate(${mousePos.x * -15}px, ${mousePos.y * -15}px)`,
          transition: 'transform 0.5s ease-out',
        }}
      />
      <div 
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 animate-orb-3"
        style={{
          background: 'radial-gradient(circle, rgba(34,211,238,0.4) 0%, rgba(59,130,246,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          left: '20%',
          transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 10}px)`,
          transition: 'transform 0.5s ease-out',
        }}
      />
      
      {/* Mesh gradient overlay */}
      <div className="absolute inset-0 opacity-30"
        style={{
          background: `
            radial-gradient(at 40% 20%, rgba(139,92,246,0.15) 0px, transparent 50%),
            radial-gradient(at 80% 0%, rgba(236,72,153,0.1) 0px, transparent 50%),
            radial-gradient(at 0% 50%, rgba(34,211,238,0.1) 0px, transparent 50%),
            radial-gradient(at 80% 50%, rgba(249,115,22,0.1) 0px, transparent 50%),
            radial-gradient(at 0% 100%, rgba(139,92,246,0.1) 0px, transparent 50%)
          `,
        }}
      />
    </div>
  );
}

// 3D Hero Scene
function Hero3DScene() {
  const mousePos = useMousePosition();

  return (
    <div className="relative w-full h-[450px] sm:h-[520px]" style={{ perspective: '1200px' }}>
      {/* Main floating card stack */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          transform: `translate(-50%, -50%) rotateX(${mousePos.y * -10}deg) rotateY(${mousePos.x * 15}deg)`,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.4s cubic-bezier(0.33, 1, 0.68, 1)',
        }}
      >
        {/* Back layers */}
        <div
          className="absolute w-72 h-[340px] rounded-3xl shadow-2xl"
          style={{ 
            transform: 'translateZ(-60px) rotate(-4deg)', 
            background: 'linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(217,70,239,0.2) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)',
          }}
        />
        <div
          className="absolute w-72 h-[340px] rounded-3xl shadow-xl"
          style={{ 
            transform: 'translateZ(-30px) rotate(-2deg)', 
            background: 'linear-gradient(135deg, rgba(236,72,153,0.25) 0%, rgba(249,115,22,0.15) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        />
        
        {/* Main card */}
        <div
          className="relative w-72 h-[340px] rounded-3xl shadow-2xl overflow-hidden"
          style={{ 
            transform: 'translateZ(0px)',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.5)',
          }}
        >
          {/* Gradient border effect */}
          <div className="absolute inset-0 rounded-3xl p-[1px] bg-gradient-to-br from-violet-400 via-fuchsia-400 to-pink-400 opacity-50" />
          
          {/* Card content */}
          <div className="relative p-7 space-y-5 h-full">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <BookOpen size={22} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="h-3.5 w-32 bg-gradient-to-r from-slate-200 to-slate-100 rounded-full" />
                <div className="h-2.5 w-20 bg-slate-100 rounded-full mt-2" />
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="h-3 w-full bg-gradient-to-r from-slate-100 to-slate-50 rounded-full" />
              <div className="h-3 w-5/6 bg-slate-100/80 rounded-full" />
              <div className="h-3 w-4/6 bg-slate-100/60 rounded-full" />
            </div>
            
            <div className="flex gap-2.5">
              <div className="h-7 w-20 bg-gradient-to-r from-violet-100 to-fuchsia-100 rounded-xl" />
              <div className="h-7 w-24 bg-gradient-to-r from-pink-100 to-rose-100 rounded-xl" />
            </div>
            
            <div className="space-y-3 pt-2">
              <div className="h-2.5 w-full bg-slate-50 rounded-full" />
              <div className="h-2.5 w-3/4 bg-slate-50 rounded-full" />
            </div>
            
            {/* Trust score */}
            <div className="pt-3">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-400 font-medium text-[10px] uppercase tracking-wide">Trust Score</span>
                <span className="text-violet-600 font-bold text-[11px]">92%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full w-[92%] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 rounded-full relative overflow-hidden">
                  <div className="absolute inset-0 animate-shimmer-bar" />
                </div>
              </div>
            </div>
          </div>
          
          {/* Card shimmer */}
          <div className="absolute inset-0 animate-card-shimmer opacity-40" />
        </div>
      </div>

      {/* Floating elements */}
      <Float3D className="absolute top-4 left-[5%] sm:left-[12%]" delay={0} duration={7}>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 border border-amber-300/50 shadow-xl shadow-amber-500/25 flex items-center justify-center backdrop-blur-sm"
          style={{ transform: 'translateZ(80px) rotate(-5deg)' }}>
          <Star size={26} className="text-white fill-white/50" />
        </div>
      </Float3D>

      <Float3D className="absolute top-12 right-[5%] sm:right-[10%]" delay={1.2} duration={8}>
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 border border-rose-300/50 shadow-xl shadow-rose-500/25 flex items-center justify-center"
          style={{ transform: 'translateZ(60px) rotate(8deg)' }}>
          <Heart size={22} className="text-white fill-white/50" />
        </div>
      </Float3D>

      <Float3D className="absolute bottom-16 left-[3%] sm:left-[8%]" delay={0.6} duration={6}>
        <div className="w-18 h-18 p-4 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-500 border border-violet-300/50 shadow-xl shadow-violet-500/25 flex items-center justify-center"
          style={{ transform: 'translateZ(70px) rotate(-3deg)' }}>
          <Award size={28} className="text-white" />
        </div>
      </Float3D>

      <Float3D className="absolute bottom-12 right-[3%] sm:right-[8%]" delay={1.8} duration={9}>
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 border border-cyan-300/50 shadow-xl shadow-cyan-500/25 flex items-center justify-center"
          style={{ transform: 'translateZ(50px) rotate(5deg)' }}>
          <MessageSquare size={20} className="text-white" />
        </div>
      </Float3D>

      <Float3D className="absolute top-1/2 left-[0%] sm:left-[4%]" delay={2.5} duration={10}>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-green-500 border border-emerald-300/50 shadow-lg shadow-emerald-500/20 flex items-center justify-center"
          style={{ transform: 'translateZ(40px)' }}>
          <CheckCircle size={18} className="text-white" />
        </div>
      </Float3D>

      <Float3D className="absolute top-1/3 right-[0%] sm:right-[5%]" delay={0.9} duration={7.5}>
        <div className="w-13 h-13 p-3 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 border border-blue-300/50 shadow-lg shadow-blue-500/20 flex items-center justify-center"
          style={{ transform: 'translateZ(55px) rotate(-8deg)' }}>
          <Zap size={20} className="text-white fill-white/50" />
        </div>
      </Float3D>

      {/* Particle system */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full animate-particle"
          style={{
            width: `${4 + Math.random() * 6}px`,
            height: `${4 + Math.random() * 6}px`,
            background: [
              'linear-gradient(135deg, #8b5cf6, #a855f7)',
              'linear-gradient(135deg, #ec4899, #f43f5e)',
              'linear-gradient(135deg, #f59e0b, #f97316)',
              'linear-gradient(135deg, #22d3ee, #06b6d4)',
              'linear-gradient(135deg, #10b981, #34d399)',
            ][i % 5],
            top: `${10 + Math.random() * 80}%`,
            left: `${5 + Math.random() * 90}%`,
            animationDelay: `${i * 0.5}s`,
            animationDuration: `${4 + Math.random() * 4}s`,
            boxShadow: '0 0 10px currentColor',
          }}
        />
      ))}
      
      {/* Glow rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-violet-200/30 animate-pulse-slow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-fuchsia-200/20 animate-pulse-slower" />
    </div>
  );
}

/* ═══════════════════════ MAIN PAGE ═══════════════════════ */
export default function HomePage() {
  const [stats, setStats] = useState(null);
  const scrollProgress = useScrollProgress();

  useEffect(() => {
    axios.get('/api/analytics/summary').then(r => setStats(r.data)).catch(() => {});
  }, []);

  const features = [
    {
      icon: Shield, title: 'Trust Score System',
      desc: "Every resource rated by the community — so you always know what's worth your time.",
      gradient: 'from-violet-500 to-purple-600',
      bgGradient: 'from-violet-50 to-purple-50',
      shadowColor: 'shadow-violet-500/20',
      iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
    },
    {
      icon: Zap, title: 'Smart Tag Suggestions',
      desc: 'Auto‑suggested module tags make finding the right material effortless.',
      gradient: 'from-cyan-500 to-teal-600',
      bgGradient: 'from-cyan-50 to-teal-50',
      shadowColor: 'shadow-cyan-500/20',
      iconBg: 'bg-gradient-to-br from-cyan-500 to-teal-600',
    },
    {
      icon: TrendingUp, title: 'Exam Pattern Analyser',
      desc: 'Visualise frequently tested topics from past papers and study smarter.',
      gradient: 'from-orange-500 to-amber-600',
      bgGradient: 'from-orange-50 to-amber-50',
      shadowColor: 'shadow-orange-500/20',
      iconBg: 'bg-gradient-to-br from-orange-500 to-amber-600',
    },
    {
      icon: Award, title: 'Gamified Points & Badges',
      desc: 'Earn recognition for every upload, answer and helpful contribution you make.',
      gradient: 'from-pink-500 to-rose-600',
      bgGradient: 'from-pink-50 to-rose-50',
      shadowColor: 'shadow-pink-500/20',
      iconBg: 'bg-gradient-to-br from-pink-500 to-rose-600',
    },
  ];

  const howItWorks = [
    { step: '01', title: 'Create Account', desc: "Sign up in seconds — it's completely free.", icon: Users, color: 'from-violet-500 to-purple-600' },
    { step: '02', title: 'Discover & Upload', desc: 'Browse resources or share your own notes & papers.', icon: FileText, color: 'from-cyan-500 to-teal-600' },
    { step: '03', title: 'Rate & Discuss', desc: 'Leave reviews, ask questions, and help peers.', icon: MessageSquare, color: 'from-orange-500 to-amber-600' },
    { step: '04', title: 'Earn & Grow', desc: 'Collect points, badges, and climb the leaderboard.', icon: Award, color: 'from-pink-500 to-rose-600' },
  ];

  const testimonials = [
    { name: 'Sarah K.', role: 'CS Student', text: 'This platform saved my finals! The trust scores helped me find quality notes quickly.', avatar: '👩‍💻' },
    { name: 'Mike R.', role: 'Engineering', text: 'Love the gamification aspect. Makes studying feel rewarding!', avatar: '👨‍🔬' },
    { name: 'Emma L.', role: 'Medical Student', text: 'The exam pattern analyzer is a game-changer for studying efficiently.', avatar: '👩‍⚕️' },
  ];

  return (
    <>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          25% { transform: translateY(-18px) rotateX(3deg) rotateY(4deg); }
          50% { transform: translateY(-10px) rotateX(-2deg) rotateY(-3deg); }
          75% { transform: translateY(-20px) rotateX(2deg) rotateY(2deg); }
        }

        @keyframes orb-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(50px, -80px) scale(1.1); }
          66% { transform: translate(-30px, 40px) scale(0.95); }
        }
        @keyframes orb-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-60px, 50px) scale(1.08); }
        }
        @keyframes orb-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -30px) scale(1.05); }
          66% { transform: translate(-20px, 60px) scale(0.92); }
        }
        .animate-orb-1 { animation: orb-1 15s ease-in-out infinite; }
        .animate-orb-2 { animation: orb-2 18s ease-in-out infinite; }
        .animate-orb-3 { animation: orb-3 20s ease-in-out infinite; }

        @keyframes particle {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.4; }
          25% { transform: translate(15px, -25px) scale(1.6); opacity: 0.8; }
          50% { transform: translate(-20px, -15px) scale(0.9); opacity: 0.5; }
          75% { transform: translate(10px, -35px) scale(1.3); opacity: 0.7; }
        }
        .animate-particle { animation: particle 6s ease-in-out infinite; }

        @keyframes shimmer-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer-bar {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%);
          animation: shimmer-bar 2s ease-in-out infinite;
        }

        @keyframes card-shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-card-shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%);
          background-size: 200% 100%;
          animation: card-shimmer 4s ease-in-out infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
          background-size: 200% 100%;
          animation: shimmer 2.5s infinite;
        }

        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 4s ease infinite;
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.5; transform: translate(-50%, -50%) scale(1.05); }
        }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animate-pulse-slower { animation: pulse-slow 6s ease-in-out infinite; }

        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-subtle { animation: bounce-subtle 3s ease-in-out infinite; }

        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(139,92,246,0.3); }
          50% { box-shadow: 0 0 40px rgba(139,92,246,0.5), 0 0 60px rgba(217,70,239,0.3); }
        }
        .animate-glow { animation: glow 3s ease-in-out infinite; }

        @keyframes slide-up-fade {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes text-gradient {
          0%, 100% { background-position: 0% center; }
          50% { background-position: 100% center; }
        }
        .animate-text-gradient {
          background-size: 200% auto;
          animation: text-gradient 4s linear infinite;
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.5);
        }

        .glass-card-dark {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>

      <ScrollProgressBar />

      <div className="min-h-screen overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50">
        {/* ────────────────── HERO ────────────────── */}
        <section className="relative min-h-[90vh] flex items-center py-12 sm:py-16 lg:py-20">
          <GradientOrbs />

          {/* Grid pattern */}
          <div className="absolute inset-0 -z-10" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.08) 1px, transparent 0)',
            backgroundSize: '40px 40px',
          }} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Left - Text Content */}
              <div className="space-y-8 text-center lg:text-left">
                <ScrollReveal delay={100}>
                  <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full
                    bg-gradient-to-r from-violet-100 to-fuchsia-100 border border-violet-200/60
                    text-violet-700 text-sm font-semibold shadow-lg shadow-violet-500/10">
                    <Sparkles size={16} className="text-amber-500 animate-pulse" />
                    Smart Academic Resource Platform
                    <span className="flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-violet-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                    </span>
                  </div>
                </ScrollReveal>

                <ScrollReveal delay={200}>
                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black
                    text-slate-900 leading-[1.05] tracking-tight">
                    <TextReveal text="Learn Smarter" className="block" delay={300} />
                    <span className="block mt-2">
                      <span className="text-slate-600">with </span>
                      <span className="relative inline-block">
                        <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 
                          bg-clip-text text-transparent animate-text-gradient"
                          style={{ backgroundSize: '200% auto' }}>
                          Verified
                        </span>
                        <svg className="absolute -bottom-2 left-0 w-full h-3" viewBox="0 0 200 12" fill="none">
                          <path d="M2 8 Q50 2, 100 6 T198 4" stroke="url(#heroGrad)" strokeWidth="4" strokeLinecap="round" className="animate-draw" />
                          <defs>
                            <linearGradient id="heroGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#8b5cf6" />
                              <stop offset="50%" stopColor="#d946ef" />
                              <stop offset="100%" stopColor="#ec4899" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </span>
                    </span>
                    <TextReveal text="Resources" className="block mt-2" delay={500} />
                  </h1>
                </ScrollReveal>

                <ScrollReveal delay={400} blur>
                  <p className="text-slate-500 text-lg sm:text-xl max-w-xl mx-auto lg:mx-0 leading-relaxed">
                    Access lecture notes, past papers & peer Q&A — all with{' '}
                    <span className="text-violet-600 font-semibold">community trust scores</span>,{' '}
                    version control and a <span className="text-fuchsia-600 font-semibold">gamified experience</span>.
                  </p>
                </ScrollReveal>

                <ScrollReveal delay={500}>
                  <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
                    <Link to="/resources">
                      <MagneticButton className="group relative inline-flex items-center gap-2.5 px-8 py-4
                        rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600
                        text-white font-bold shadow-xl shadow-violet-500/30
                        hover:shadow-2xl hover:shadow-violet-500/40
                        transition-all duration-500 text-base overflow-hidden">
                        <span className="absolute inset-0 rounded-2xl animate-shimmer" />
                        <span className="relative flex items-center gap-2">
                          Browse Resources
                          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
                        </span>
                      </MagneticButton>
                    </Link>
                    <Link to="/questions">
                      <MagneticButton className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl
                        bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-700
                        font-bold shadow-lg hover:border-violet-300 hover:text-violet-700
                        hover:bg-violet-50/50 transition-all duration-300 text-base">
                        <MessageSquare size={18} />
                        Explore Q&A
                      </MagneticButton>
                    </Link>
                  </div>
                </ScrollReveal>

                {/* Quick stats */}
                <ScrollReveal delay={600}>
                  <div className="flex items-center gap-8 justify-center lg:justify-start pt-4">
                    {[
                      { label: 'Resources', value: stats?.totalResources || '500+', icon: BookOpen, color: 'text-violet-500' },
                      { label: 'Students', value: stats?.totalUsers || '1K+', icon: Users, color: 'text-fuchsia-500' },
                      { label: 'Trust Rate', value: '92%', icon: Shield, color: 'text-pink-500' },
                    ].map((s, i) => (
                      <div key={i} className="text-center lg:text-left group">
                        <div className="flex items-center gap-2 justify-center lg:justify-start">
                          <s.icon size={16} className={`${s.color} group-hover:scale-110 transition-transform`} />
                          <span className="text-2xl font-display font-black text-slate-800">{s.value}</span>
                        </div>
                        <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-1">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </ScrollReveal>
              </div>

              {/* Right - 3D Scene */}
              <ScrollReveal delay={300} direction="left" distance={80}>
                <div className="hidden lg:block">
                  <Hero3DScene />
                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce-subtle">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-widest">Scroll</span>
            <div className="w-6 h-10 rounded-full border-2 border-slate-300 flex justify-center pt-2">
              <div className="w-1.5 h-3 rounded-full bg-gradient-to-b from-violet-500 to-fuchsia-500 animate-bounce" />
            </div>
          </div>
        </section>

        {/* ────────────────── FLOATING STATS ────────────────── */}
        {stats && (
          <section className="relative -mt-8 mb-16 z-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <ScrollReveal>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                  {[
                    { label: 'Resources', value: stats.totalResources, icon: BookOpen, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
                    { label: 'Questions', value: stats.totalQuestions, icon: MessageSquare, gradient: 'from-cyan-500 to-teal-600', shadow: 'shadow-cyan-500/20' },
                    { label: 'Students', value: stats.totalUsers, icon: Users, gradient: 'from-orange-500 to-amber-600', shadow: 'shadow-orange-500/20' },
                    { label: 'Downloads', value: stats.totalTransactions, icon: Download, gradient: 'from-pink-500 to-rose-600', shadow: 'shadow-pink-500/20' },
                  ].map(({ label, value, icon: Icon, gradient, shadow }, idx) => (
                    <ScrollReveal key={label} delay={idx * 100} direction="up" distance={40}>
                      <TiltCard intensity={12}>
                        <div className={`group relative glass-card rounded-2xl p-6 text-center 
                          shadow-xl ${shadow} hover:shadow-2xl transition-all duration-500 overflow-hidden`}>
                          {/* Gradient line */}
                          <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient}
                            transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />
                          
                          <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${gradient}
                            flex items-center justify-center shadow-lg ${shadow} group-hover:scale-110 
                            group-hover:rotate-3 transition-all duration-500`}>
                            <Icon size={24} className="text-white" />
                          </div>
                          <div className="text-3xl sm:text-4xl font-display font-black text-slate-800">
                            <AnimatedCounter end={value || 0} />
                          </div>
                          <div className="text-slate-400 text-sm font-semibold mt-1 uppercase tracking-wider">{label}</div>
                        </div>
                      </TiltCard>
                    </ScrollReveal>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </section>
        )}

        {/* ────────────────── FEATURES ────────────────── */}
        <section className="relative py-24 sm:py-32 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-50/50 via-violet-50/30 to-white" />
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] rounded-full
              bg-gradient-to-r from-violet-100/40 via-fuchsia-100/30 to-pink-100/40 blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-100 to-fuchsia-100 
                  border border-violet-200/60 text-sm font-bold text-violet-600 uppercase tracking-widest">
                  <Layers size={14} />
                  Why Choose Us
                </div>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-slate-900">
                  Powerful{' '}
                  <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                    Features
                  </span>
                </h2>
                <p className="text-slate-500 max-w-2xl mx-auto text-lg">
                  Built from the ground up to make academic collaboration trustworthy, engaging, and fun.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {features.map(({ icon: Icon, title, desc, gradient, bgGradient, shadowColor, iconBg }, idx) => (
                <ScrollReveal key={title} delay={idx * 120} direction="up" distance={50}>
                  <TiltCard intensity={10} className="h-full">
                    <div className={`group relative bg-gradient-to-br ${bgGradient} rounded-3xl border border-white/60
                      p-8 space-y-5 shadow-xl ${shadowColor} hover:shadow-2xl transition-all duration-500 overflow-hidden h-full`}>
                      {/* Glow effect on hover */}
                      <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br ${gradient}
                        opacity-0 group-hover:opacity-20 transition-all duration-700 blur-3xl`} />
                      
                      <div className={`relative w-16 h-16 ${iconBg} rounded-2xl flex items-center justify-center 
                        shadow-lg ${shadowColor} group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                        <Icon size={28} className="text-white" />
                        {/* Ring animation */}
                        <div className="absolute inset-0 rounded-2xl ring-4 ring-white/30 opacity-0 
                          group-hover:opacity-100 group-hover:ring-8 group-hover:ring-white/10 transition-all duration-500" />
                      </div>
                      <h3 className="font-display font-bold text-slate-800 text-xl">{title}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
                      
                      {/* Arrow link */}
                      <div className="flex items-center gap-2 text-sm font-semibold pt-2 opacity-0 group-hover:opacity-100 
                        translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                        <span className={`bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>Learn more</span>
                        <ArrowRight size={14} className={`bg-gradient-to-r ${gradient} bg-clip-text text-violet-500`} />
                      </div>
                    </div>
                  </TiltCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ────────────────── HOW IT WORKS ────────────────── */}
        <section className="relative py-24 sm:py-32 bg-gradient-to-b from-white via-slate-50/50 to-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-100 to-teal-100 
                  border border-cyan-200/60 text-sm font-bold text-cyan-600 uppercase tracking-widest">
                  <Play size={14} />
                  Getting Started
                </div>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-slate-900">
                  How It{' '}
                  <span className="bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 bg-clip-text text-transparent">
                    Works
                  </span>
                </h2>
              </div>
            </ScrollReveal>

            <div className="relative">
              {/* Connector line */}
              <div className="hidden lg:block absolute top-20 left-[12%] right-[12%] h-1 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-200 via-fuchsia-200 to-pink-200" />
                <div 
                  className="absolute top-0 h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 transition-all duration-1000"
                  style={{ width: `${Math.min(scrollProgress * 2, 100)}%` }}
                />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
                {howItWorks.map(({ step, title, desc, icon: Icon, color }, idx) => (
                  <ScrollReveal key={step} delay={idx * 150} direction="up" distance={60}>
                    <TiltCard intensity={8}>
                      <div className="relative text-center space-y-5 p-4">
                        <div className="relative w-32 h-32 mx-auto group">
                          {/* Outer ring with gradient */}
                          <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${color} opacity-20
                            group-hover:opacity-30 transition-opacity duration-500`} />
                          <div className="absolute inset-2 rounded-full bg-white/90 backdrop-blur-sm shadow-inner" />
                          
                          {/* Center icon */}
                          <div className="absolute inset-4 rounded-full bg-white flex items-center justify-center 
                            shadow-xl group-hover:scale-105 transition-transform duration-500">
                            <Icon size={36} className="text-slate-700" />
                          </div>
                          
                          {/* Step badge */}
                          <span className={`absolute -top-2 -right-2 w-10 h-10 rounded-2xl bg-gradient-to-br ${color}
                            text-white text-sm font-black flex items-center justify-center shadow-lg
                            group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`}>
                            {step}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-slate-800 text-xl">{title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto">{desc}</p>
                      </div>
                    </TiltCard>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ────────────────── TOP RESOURCES ────────────────── */}
        {stats?.topResources?.length > 0 && (
          <section className="relative py-24 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
              <ScrollReveal>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 
                      border border-amber-200/60 text-xs font-bold text-amber-600 uppercase tracking-widest mb-3">
                      <TrendingUp size={12} /> Most Popular
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-slate-900">
                      Top Resources
                    </h2>
                  </div>
                  <Link to="/resources"
                    className="group inline-flex items-center gap-2 text-violet-600 hover:text-violet-700 
                      font-bold px-5 py-2.5 rounded-xl hover:bg-violet-50 transition-all duration-300">
                    View all
                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </ScrollReveal>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {stats.topResources.slice(0, 3).map((r, idx) => (
                  <ScrollReveal key={r._id} delay={idx * 120} direction="up" distance={50}>
                    <TiltCard intensity={10} className="h-full">
                      <Link to={`/resources/${r._id}`}
                        className="group relative glass-card rounded-3xl border border-slate-200/60
                          p-7 space-y-5 block shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden h-full">
                        {/* Rank badge */}
                        <div className={`absolute top-5 right-5 w-12 h-12 rounded-2xl flex items-center justify-center
                          text-base font-black text-white shadow-lg ${
                            idx === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/30' :
                            idx === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400 shadow-slate-400/30' :
                            'bg-gradient-to-br from-amber-600 to-yellow-700 shadow-amber-600/30'
                          }`}>
                          #{idx + 1}
                        </div>

                        <div className="pr-14">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5
                            rounded-xl bg-gradient-to-r from-violet-100 to-fuchsia-100 text-violet-700 
                            border border-violet-200/60 mb-4">
                            <BookOpen size={11} />
                            {r.module}
                          </span>
                          <h3 className="font-display font-bold text-slate-800 text-xl leading-snug
                            group-hover:text-violet-700 transition-colors duration-300">
                            {r.title}
                          </h3>
                        </div>

                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-400 font-medium">
                              <Download size={14} />
                              {r.downloads?.toLocaleString()} downloads
                            </span>
                            <span className="font-black text-violet-600">{r.trustScore}%</span>
                          </div>
                          <TrustBar score={r.trustScore} />
                        </div>

                        {/* Hover CTA */}
                        <div className="flex items-center gap-2 text-violet-600 text-sm font-bold pt-3
                          opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                          View resource <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </Link>
                    </TiltCard>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ────────────────── TESTIMONIALS ────────────────── */}
        <section className="relative py-24 sm:py-32 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-50 via-violet-50/30 to-white" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-pink-100 to-rose-100 
                  border border-pink-200/60 text-sm font-bold text-pink-600 uppercase tracking-widest">
                  <Heart size={14} className="fill-pink-500" /> Student Love
                </div>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-slate-900">
                  What Students{' '}
                  <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 bg-clip-text text-transparent">
                    Say
                  </span>
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
              {testimonials.map((t, idx) => (
                <ScrollReveal key={idx} delay={idx * 150} direction="up" distance={50}>
                  <TiltCard intensity={8} className="h-full">
                    <div className="relative glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl 
                      transition-all duration-500 h-full border border-slate-200/60">
                      {/* Quote icon */}
                      <div className="absolute top-6 right-6 text-5xl text-violet-100 font-serif">"</div>
                      
                      <div className="relative space-y-6">
                        <p className="text-slate-600 leading-relaxed italic">"{t.text}"</p>
                        
                        <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 
                            flex items-center justify-center text-2xl shadow-inner">
                            {t.avatar}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{t.name}</div>
                            <div className="text-sm text-slate-400">{t.role}</div>
                          </div>
                        </div>
                        
                        {/* Stars */}
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={16} className="text-amber-400 fill-amber-400" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ────────────────── TOP CONTRIBUTORS ────────────────── */}
        {stats?.topContributors?.length > 0 && (
          <section className="relative py-24 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
              <ScrollReveal>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-100 to-violet-100 
                      border border-purple-200/60 text-xs font-bold text-purple-600 uppercase tracking-widest mb-3">
                      <Crown size={12} /> Community Heroes
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-slate-900">
                      Top Contributors
                    </h2>
                  </div>
                  <Link to="/leaderboard"
                    className="group inline-flex items-center gap-2 text-violet-600 hover:text-violet-700 
                      font-bold px-5 py-2.5 rounded-xl hover:bg-violet-50 transition-all duration-300">
                    Leaderboard
                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={100}>
                <div className="flex gap-5 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-thin 
                  scrollbar-thumb-violet-200 scrollbar-track-transparent">
                  {stats.topContributors.map((u, i) => (
                    <TiltCard key={u._id} intensity={12} className="shrink-0 snap-start">
                      <div className="group glass-card rounded-3xl p-7 text-center min-w-[200px] 
                        shadow-xl hover:shadow-2xl transition-all duration-500 border border-slate-200/60">
                        <div className="relative mx-auto w-24 h-24 mb-5">
                          <div className={`w-24 h-24 rounded-2xl flex items-center justify-center
                            text-3xl font-black text-white shadow-xl group-hover:scale-105 
                            group-hover:rotate-3 transition-all duration-500 ${
                              i === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 ring-4 ring-amber-200/50 shadow-amber-500/30' :
                              i === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400 ring-4 ring-slate-200/50 shadow-slate-400/30' :
                              i === 2 ? 'bg-gradient-to-br from-amber-600 to-yellow-700 ring-4 ring-amber-300/50 shadow-amber-600/30' :
                              'bg-gradient-to-br from-violet-500 to-purple-600 ring-4 ring-violet-200/50 shadow-violet-500/30'
                            }`}>
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          {i < 3 && (
                            <span className="absolute -top-3 -right-3 text-3xl drop-shadow-lg animate-bounce-subtle">
                              {['🥇', '🥈', '🥉'][i]}
                            </span>
                          )}
                        </div>
                        <div className="font-display font-bold text-slate-800 text-lg">{u.name?.split(' ')[0]}</div>
                        <div className="mt-3 inline-flex items-center gap-2 text-sm font-bold
                          text-violet-600 bg-gradient-to-r from-violet-100 to-fuchsia-100 px-4 py-2 
                          rounded-full border border-violet-200/60">
                          <Star size={14} className="fill-violet-500 text-violet-500" />
                          {u.points?.toLocaleString()} pts
                        </div>
                      </div>
                    </TiltCard>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </section>
        )}

        {/* ────────────────── CTA ────────────────── */}
        <section className="relative py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <ScrollReveal>
              <TiltCard intensity={5}>
                <div className="relative rounded-[2.5rem] overflow-hidden">
                  {/* Animated gradient background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600 animate-gradient-x" />
                  
                  {/* Mesh pattern */}
                  <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: `
                      radial-gradient(circle at 25% 25%, white 2px, transparent 0),
                      radial-gradient(circle at 75% 75%, white 2px, transparent 0)
                    `,
                    backgroundSize: '60px 60px',
                  }} />
                  
                  {/* Floating elements */}
                  <Float3D className="absolute top-10 left-10 opacity-20" delay={0} duration={8}>
                    <BookOpen size={60} className="text-white" />
                  </Float3D>
                  <Float3D className="absolute bottom-10 right-10 opacity-20" delay={1.5} duration={7}>
                    <Award size={50} className="text-white" />
                  </Float3D>
                  <Float3D className="absolute top-1/2 right-1/4 opacity-15" delay={2.5} duration={9}>
                    <Sparkles size={40} className="text-white" />
                  </Float3D>
                  
                  {/* Glow orbs */}
                  <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                  <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-white/10 rounded-full blur-3xl" />

                  <div className="relative z-10 px-8 sm:px-16 py-16 sm:py-24 text-center space-y-8">
                    <ScrollReveal delay={100}>
                      <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full
                        bg-white/15 backdrop-blur-md text-white/95 text-sm font-semibold border border-white/20">
                        <Rocket size={16} />
                        Join thousands of students
                      </div>
                    </ScrollReveal>
                    
                    <ScrollReveal delay={200}>
                      <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-white leading-tight">
                        Start Contributing
                        <br />
                        <span className="text-white/80">Today</span>
                      </h2>
                    </ScrollReveal>
                    
                    <ScrollReveal delay={300}>
                      <p className="text-white/80 max-w-lg mx-auto text-lg leading-relaxed">
                        Upload resources, answer questions, earn points and badges.
                        Be part of a trusted academic community.
                      </p>
                    </ScrollReveal>
                    
                    <ScrollReveal delay={400}>
                      <div className="flex flex-wrap gap-4 justify-center pt-4">
                        <Link to="/register">
                          <MagneticButton className="group inline-flex items-center gap-2.5 px-10 py-4 rounded-2xl
                            bg-white text-violet-700 font-bold shadow-2xl shadow-black/20
                            hover:shadow-3xl transition-all duration-500 text-lg">
                            Join Free
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                          </MagneticButton>
                        </Link>
                        <Link to="/upload">
                          <MagneticButton className="inline-flex items-center gap-2.5 px-10 py-4 rounded-2xl
                            border-2 border-white/30 text-white font-semibold backdrop-blur-sm
                            hover:bg-white/15 transition-all duration-300 text-lg">
                            Upload Resource
                          </MagneticButton>
                        </Link>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          </div>
        </section>

        {/* ────────────────── FOOTER ────────────────── */}
        <ScrollReveal>
          <footer className="relative py-12 border-t border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  Made with{' '}
                  <Heart size={14} className="text-pink-500 fill-pink-500 animate-pulse" />{' '}
                  for students, by students
                </div>
                <div className="flex items-center gap-1 text-slate-300">
                  <Coffee size={14} />
                  <span className="text-xs">Powered by coffee & late nights</span>
                </div>
              </div>
            </div>
          </footer>
        </ScrollReveal>
      </div>
    </>
  );
}