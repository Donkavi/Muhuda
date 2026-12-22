type P = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const InstagramIcon = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.200 6.800h.01" /></svg>
);
export const FacebookIcon = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><path d="M15 3h3v4h-3a1 1 0 0 0-1 1v3h4l-1 4h-3v6h-4v-6H7v-4h3V8a5 5 0 0 1 5-5Z" /></svg>
);
export const WhatsAppIcon = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><path d="M3.500 20.500 5 16.200A8.500 8.500 0 1 1 8.200 19.200Z" /><path d="M9 8.500c-.5 2.500 3.500 6.500 6 6l.8-1.700-2-1-1 .8a5 5 0 0 1-1.900-1.900l.8-1-1-2Z" /></svg>
);
