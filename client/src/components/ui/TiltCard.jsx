import { useRef } from 'react';
import { motion, useSpring } from 'motion/react';
import { useFinePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery';

const SPRING = { stiffness: 220, damping: 20, mass: 0.6 };

// A card that leans towards the pointer, with a soft glare that follows it.
// Only on a mouse or trackpad, and not for people who ask for less motion.
export default function TiltCard({ as = 'div', max = 6, className = '', children, ...rest }) {
  const ref = useRef(null);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const on = fine && !reduced;
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const Component = motion[as] ?? motion.div;

  const move = (e) => {
    if (!on || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    rotateY.set((x - 0.5) * 2 * max);
    rotateX.set(-(y - 0.5) * 2 * max);
    ref.current.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
  };
  const leave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <Component
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={`tilt-card relative ${className}`}
      {...rest}
    >
      {children}
      {on && <span aria-hidden="true" className="tilt-glare" />}
    </Component>
  );
}
