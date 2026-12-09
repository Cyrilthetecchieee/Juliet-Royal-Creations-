"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export default function Preloader() {
  const [isVisible, setIsVisible] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo(0, 0);
    const duration = prefersReducedMotion ? 450 : 1600;
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, duration);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="editorial-preloader"
          initial={{ y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.35 } }
              : {
                  y: "-100%",
                  transition: {
                    duration: 0.85,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }
          }
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8F7F2] px-6 select-none"
          aria-label="Loading Juliet Royal Creations"
        >
          <div className="flex flex-col items-center text-center">
            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, letterSpacing: "0.24em", y: 8 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, letterSpacing: "0.12em", y: 0 }
              }
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="font-cinzel text-3xl sm:text-4xl md:text-[42px] font-normal uppercase text-[#1C1816]"
            >
              JULIET
            </motion.span>

            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, letterSpacing: "0.38em" }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, letterSpacing: "0.28em" }
              }
              transition={{
                duration: 0.9,
                delay: 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-2 font-cinzel text-[10px] sm:text-[11px] uppercase text-[#6E635C]"
            >
              ROYAL CREATIONS
            </motion.span>

            {/* Thin #8C4A3B hairline progress bar */}
            <div className="mt-7 h-[1px] w-36 sm:w-44 overflow-hidden bg-[#E6DFD5]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.35 : 1.35,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "left" }}
                className="h-full w-full bg-[#8C4A3B]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
