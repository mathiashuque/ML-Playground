"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

const easeOut = [0.16, 1, 0.3, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 },
};

type RevealChildrenProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/** Fades content in once it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: RevealChildrenProps) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1.1, ease: easeOut, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Fades content in on mount, for above-the-fold content. */
export function MountReveal({ children, className, delay = 0 }: RevealChildrenProps) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      transition={{ duration: 1.1, ease: easeOut, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Fades a list item in once it scrolls into view; safe to use directly inside <ol>/<ul>. */
export function RevealListItem({ children, className, delay = 0 }: RevealChildrenProps) {
  return (
    <motion.li
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1.1, ease: easeOut, delay }}
    >
      {children}
    </motion.li>
  );
}

/** Lifts its content slightly on hover/tap, for links and buttons. */
export function HoverLift({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.span
      className={className}
      whileHover={{ y: -2 }}
      whileTap={{ y: 0 }}
      transition={{ duration: 0.15, ease: easeOut }}
    >
      {children}
    </motion.span>
  );
}
