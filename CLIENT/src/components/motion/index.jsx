import React from 'react';
import { motion as Motion, useReducedMotion } from 'motion/react';
import { UNSLOP_EASE } from '../../hooks/useScrollAnimations.js';

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.36,
  y = 8,
  style,
  ...rest
}) {
  const prefersReduced = useReducedMotion();
  return (
    <Motion.div
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{
        duration: prefersReduced ? 0.16 : duration,
        delay: prefersReduced ? 0 : delay,
        ease: UNSLOP_EASE,
      }}
      style={{ willChange: 'transform, opacity', ...style }}
      {...rest}
    >
      {children}
    </Motion.div>
  );
}

export function StaggerContainer({ children, className = '', ...rest }) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}

export function StaggerItem({ children, className = '', ...rest }) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}

export default ScrollReveal;
