"use client";

import { motion } from "framer-motion";

/** Section heading painted in left to right when it scrolls into view, like the doors heading. */
export function PaintHeading({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.h2
      id={id}
      initial={{ clipPath: "inset(-20% 100% -30% -6%)" }}
      whileInView={{ clipPath: "inset(-20% -6% -30% -6%)" }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
      className={className}
    >
      {children}
    </motion.h2>
  );
}
