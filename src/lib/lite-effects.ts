/** True on phones and tablets, where costly visual effects are reduced. Keep in sync with index.css */
export const prefersLiteEffects = () => window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
