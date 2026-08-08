"use client";

import { motion, type Variants } from "motion/react";

const easeOut = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.16, delayChildren: 0.6 } },
};

const bar: Variants = {
  hidden: { scaleY: 0 },
  visible: { scaleY: 1 },
};

export function IntroBarChart({ heights }: { heights: number[] }) {
  return (
    <motion.div
      aria-hidden="true"
      className="mt-4 flex items-end gap-1.5 self-start"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {heights.map((height, index) => (
        <motion.span
          key={index}
          variants={bar}
          transition={{ duration: 0.9, ease: easeOut }}
          className="w-3 origin-bottom border border-accent/40 bg-accent/20"
          style={{ height: `${height * 2}px` }}
        />
      ))}
    </motion.div>
  );
}
