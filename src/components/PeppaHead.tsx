import React from 'react';

export type PeppaMood = 'idle' | 'speaking' | 'listening' | 'celebrating' | 'encouraging';

interface PeppaHeadProps {
  mood: PeppaMood;
  isSpeaking: boolean;
}

export const PeppaHead: React.FC<PeppaHeadProps> = ({ mood, isSpeaking }) => {
  const isCelebrating = mood === 'celebrating';
  const isListening = mood === 'listening';

  return (
    <div className="relative flex items-center justify-center select-none">
      {/* Subtle Storybook Sky Backdrop */}
      <div
        className={`relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 rounded-full border-4 transition-transform duration-300 ${
          isCelebrating
            ? 'border-amber-300 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-100 scale-105'
            : isListening
            ? 'border-pink-300 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50'
            : 'border-slate-200 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50'
        } overflow-hidden shadow-sm`}
      >
        {/* Storybook Sun & Clouds */}
        <svg
          viewBox="0 0 280 280"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Soft Sun */}
          <circle cx="48" cy="48" r="20" fill="#FDE047" opacity="0.9" />
          {/* Soft Clouds */}
          <g fill="#FFFFFF" opacity="0.85">
            <ellipse cx="215" cy="54" rx="28" ry="12" />
            <circle cx="204" cy="48" r="12" />
            <circle cx="223" cy="46" r="14" />
            <ellipse cx="95" cy="74" rx="22" ry="9" />
            <circle cx="94" cy="68" r="10" />
          </g>
          {/* Rolling Green Meadow Hill */}
          <path
            d="M 0 232 Q 140 198 280 232 L 280 280 L 0 280 Z"
            fill="#86EFAC"
            opacity="0.7"
          />
        </svg>

        {/* Peppa Pig Large Animated Head SVG */}
        <svg
          viewBox="0 0 260 250"
          role="img"
          aria-label="Peppa Pig talking character"
          className={`relative z-10 w-60 h-60 sm:w-68 sm:h-68 transition-transform duration-300 ${
            isCelebrating
              ? 'animate-cheer-jump'
              : isListening
              ? '-rotate-3 scale-[1.02]'
              : 'animate-gentle-bob'
          }`}
        >
          {/* Red Dress Collar Shoulder Hint */}
          <path
            d="M 62 238 C 68 208, 178 208, 184 238 L 190 255 L 56 255 Z"
            fill="#EF4444"
            stroke="#DC2626"
            strokeWidth="5"
            strokeLinejoin="round"
          />

          {/* Back Ear */}
          <ellipse
            cx="90"
            cy="48"
            rx="14"
            ry="24"
            transform="rotate(-14 90 48)"
            fill="#FFB6CD"
            stroke="#EC588C"
            strokeWidth="5.5"
          />
          {/* Front Ear */}
          <ellipse
            cx="126"
            cy="42"
            rx="14"
            ry="24"
            transform="rotate(-4 126 42)"
            fill="#FFB6CD"
            stroke="#EC588C"
            strokeWidth="5.5"
          />

          {/* Main Head & Snout Silhouette */}
          <path
            d="M 118 58
               C 72 58, 44 96, 44 142
               C 44 192, 82 222, 130 222
               C 178 222, 206 192, 206 146
               C 206 132, 203 122, 200 115
               L 228 106
               C 242 101, 245 84, 237 72
               C 229 60, 214 58, 198 63
               L 158 70
               C 146 62, 132 58, 118 58 Z"
            fill="#FFB6CD"
            stroke="#EC588C"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />

          {/* Snout Tip Oval */}
          <ellipse
            cx="228"
            cy="83"
            rx="14"
            ry="21"
            transform="rotate(-14 228 83)"
            fill="#FFA0BE"
            stroke="#EC588C"
            strokeWidth="5"
          />
          {/* Nostrils */}
          <circle cx="222" cy="78" r="4.2" fill="#C83E6B" />
          <circle cx="234" cy="83" r="4.2" fill="#C83E6B" />

          {/* Rosy Cheek */}
          <circle
            cx="84"
            cy="152"
            r={isCelebrating ? '22' : '19'}
            fill="#FF7FA8"
            opacity="0.82"
          />

          {/* Left Eye */}
          <g className="animate-blink-eye">
            <circle
              cx="116"
              cy="104"
              r="14.5"
              fill="#FFFFFF"
              stroke="#EC588C"
              strokeWidth="4.5"
            />
            <circle cx="120" cy="104" r="6.5" fill="#1E293B" />
            <circle cx="122" cy="101.5" r="2" fill="#FFFFFF" />
          </g>

          {/* Right Eye */}
          <g className="animate-blink-eye">
            <circle
              cx="154"
              cy="100"
              r="14.5"
              fill="#FFFFFF"
              stroke="#EC588C"
              strokeWidth="4.5"
            />
            <circle cx="158" cy="100" r="6.5" fill="#1E293B" />
            <circle cx="160" cy="97.5" r="2" fill="#FFFFFF" />
          </g>

          {/* Mouth Expressions */}
          {isCelebrating ? (
            /* Big Happy Open Cheer Mouth */
            <g>
              <path
                d="M 112 162 Q 142 174 166 156 C 166 186, 120 194, 112 162 Z"
                fill="#C83E6B"
                stroke="#A62B54"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M 124 176 Q 140 168 154 174 Q 140 185 124 176 Z"
                fill="#FB7185"
              />
            </g>
          ) : isSpeaking ? (
            /* Animated Talking Mouth */
            <ellipse
              cx="138"
              cy="168"
              rx="15"
              ry="12"
              fill="#C83E6B"
              stroke="#A62B54"
              strokeWidth="4"
              className="animate-talk-mouth"
            />
          ) : mood === 'encouraging' ? (
            /* Gentle Encouraging Smile */
            <path
              d="M 118 164 Q 140 176 160 162"
              fill="none"
              stroke="#C83E6B"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          ) : (
            /* Classic Happy Smile */
            <path
              d="M 112 158 Q 138 186 166 156"
              fill="none"
              stroke="#C83E6B"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>
    </div>
  );
};
