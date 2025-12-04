import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { CheckCircle2, Sparkles, PartyPopper, ShoppingBag, Users } from 'lucide-react';

interface SuccessNotificationProps {
  show: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'booking' | 'event' | 'startup' | 'order' | 'join';
}

export default function SuccessNotification({ 
  show, 
  onClose, 
  title, 
  message,
  type = 'booking'
}: SuccessNotificationProps) {
  const [confettiActive, setConfettiActive] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 393, height: 844 });

  useEffect(() => {
    if (show) {
      setConfettiActive(true);
      const timer = setTimeout(() => {
        setConfettiActive(false);
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  useEffect(() => {
    const updateSize = () => {
      setWindowSize({ width: 393, height: 844 });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const getIcon = () => {
    switch (type) {
      case 'booking':
        return <CheckCircle2 className="w-16 h-16 text-green-500" />;
      case 'event':
        return <PartyPopper className="w-16 h-16 text-primary" />;
      case 'startup':
        return <Sparkles className="w-16 h-16 text-yellow" />;
      case 'order':
        return <ShoppingBag className="w-16 h-16 text-primary" />;
      case 'join':
        return <Users className="w-16 h-16 text-magenta" />;
      default:
        return <CheckCircle2 className="w-16 h-16 text-green-500" />;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'booking':
        return 'from-green-500 to-green-600';
      case 'event':
        return 'from-primary to-blue-600';
      case 'startup':
        return 'from-yellow to-yellow-400';
      case 'order':
        return 'from-primary to-blue-600';
      case 'join':
        return 'from-magenta to-pink-600';
      default:
        return 'from-green-500 to-green-600';
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Confetti */}
          {confettiActive && (
            <div className="absolute inset-0 z-[60] pointer-events-none rounded-[32px] overflow-hidden">
              <Confetti
                width={windowSize.width}
                height={windowSize.height}
                recycle={false}
                numberOfPieces={200}
                gravity={0.3}
                colors={['#01a1e3', '#ffe300', '#e60a80', '#10b981']}
              />
            </div>
          )}

          {/* Main notification */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-[55] pointer-events-none rounded-[32px]"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 50, opacity: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 300, 
                damping: 25,
                duration: 0.5
              }}
              className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm mx-4 pointer-events-auto relative overflow-hidden"
            >
              {/* Gradient background effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${getColor()} opacity-5`} />

              {/* Icon with bounce animation */}
              <motion.div
                className="flex justify-center mb-4 relative z-10"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  type: 'spring', 
                  stiffness: 200, 
                  damping: 15,
                  delay: 0.2
                }}
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 0.6,
                    delay: 0.5,
                    ease: 'easeInOut'
                  }}
                >
                  {getIcon()}
                </motion.div>
                
                {/* Pulse rings */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-br ${getColor()} rounded-full opacity-20`}
                  initial={{ scale: 0, opacity: 0.5 }}
                  animate={{ 
                    scale: [1, 2, 2.5],
                    opacity: [0.3, 0.1, 0]
                  }}
                  transition={{ 
                    duration: 1.5,
                    repeat: Infinity,
                    repeatDelay: 1,
                    ease: 'easeOut'
                  }}
                />
              </motion.div>

              {/* Title */}
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="font-heading text-dark text-2xl text-center mb-2 relative z-10"
              >
                {title}
              </motion.h3>

              {/* Message */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="font-body text-gray-600 text-center text-sm mb-6 relative z-10"
              >
                {message}
              </motion.p>

              {/* Animated progress bar */}
              <motion.div
                className="flex justify-center relative z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="w-full h-1 bg-light-gray rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${getColor()}`}
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ delay: 0.6, duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </motion.div>

              {/* Shine effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: '-100%' }}
                animate={{ x: '200%' }}
                transition={{ 
                  delay: 0.7,
                  duration: 0.8,
                  ease: 'easeInOut'
                }}
              />
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
