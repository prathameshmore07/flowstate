export const spring = {
  card: { type: 'spring', stiffness: 380, damping: 30 },
  panel: { type: 'spring', stiffness: 320, damping: 28 },
  micro: { type: 'spring', stiffness: 500, damping: 35 },
};

export const ease = {
  enter: [0.0, 0.0, 0.2, 1.0],
  exit: [0.4, 0.0, 1.0, 1.0],
  inOut: [0.4, 0.0, 0.2, 1.0],
};

export const duration = {
  fast: 0.12,
  normal: 0.2,
  slow: 0.3,
};
