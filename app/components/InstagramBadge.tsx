const instagramUrl = "https://www.instagram.com/richanthonyimages15?igsh=MTM1ajljNnpydGYwNw==";

export default function InstagramBadge() {
  return (
    <a
      href={instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Instagram"
      className="fixed bottom-6 left-6 z-[9999] flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/80 text-white/70 backdrop-blur-md transition hover:border-white/60 hover:text-white"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    </a>
  );
}
