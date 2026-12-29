/** A drawn green hill and blue sky. You know the one. */
export function Wallpaper() {
  return (
    <div className="wallpaper" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f7fe0" />
            <stop offset=".7" stopColor="#a9d6f7" />
          </linearGradient>
          <linearGradient id="hill" x1="0" y1="0" x2=".3" y2="1">
            <stop offset="0" stopColor="#8fcf3c" />
            <stop offset="1" stopColor="#3f8f22" />
          </linearGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        <rect width="1440" height="900" fill="url(#sky)" />
        <g className="clouds" fill="#fff" filter="url(#soft)">
          <path d="M120 190q40-60 110-34 50-60 120-12 80-10 90 46H120Z" opacity=".9" />
          <path d="M760 130q50-50 110-20 60-44 120 6 70 0 80 34H760Z" opacity=".8" />
          <path d="M1120 330q40-46 100-22 50-36 100 4 60 0 70 30H1120Z" opacity=".85" />
          <path d="M420 390q40-40 90-18 50-30 90 6 50 0 60 24H420Z" opacity=".7" />
        </g>
        <g className="hills">
          <path d="M0 720C300 640 520 650 760 700S1200 760 1440 690V900H0Z" fill="#5da42f" />
          <path d="M0 800C260 640 620 600 900 690S1300 800 1440 780V900H0Z" fill="url(#hill)" />
        </g>
      </svg>
    </div>
  );
}
