interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "icon" | "full" | "text";
}

export default function Logo({ className = "", size = "md", variant = "full" }: LogoProps) {
  const dimensions = {
    sm: { width: 120, height: 32, iconSize: 24 },
    md: { width: 180, height: 48, iconSize: 32 },
    lg: { width: 240, height: 64, iconSize: 40 }
  };

  const { width, height, iconSize } = dimensions[size];

  if (variant === "icon") {
    return (
      <svg 
        width={iconSize} 
        height={iconSize} 
        viewBox="0 0 40 40" 
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Outer circle with gradient */}
        <circle 
          cx="20" 
          cy="20" 
          r="18" 
          fill="url(#logoGradient)" 
          filter="url(#glow)"
          opacity="0.1"
        />
        
        {/* Code brackets */}
        <path 
          d="M12 14 L8 20 L12 26" 
          stroke="url(#logoGradient)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none"
        />
        <path 
          d="M28 14 L32 20 L28 26" 
          stroke="url(#logoGradient)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none"
        />
        
        {/* DRY letters in center */}
        <text 
          x="20" 
          y="24" 
          textAnchor="middle" 
          fontSize="8" 
          fontWeight="bold" 
          fill="url(#logoGradient)"
          fontFamily="monospace"
        >
          DRY
        </text>
      </svg>
    );
  }

  if (variant === "text") {
    return (
      <div className={`flex items-center ${className}`}>
        <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          DRY Developers
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <svg 
        width={iconSize} 
        height={iconSize} 
        viewBox="0 0 40 40" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="logoGradientFull" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <filter id="glowFull">
            <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Outer circle with gradient */}
        <circle 
          cx="20" 
          cy="20" 
          r="18" 
          fill="url(#logoGradientFull)" 
          filter="url(#glowFull)"
          opacity="0.1"
        />
        
        {/* Code brackets */}
        <path 
          d="M12 14 L8 20 L12 26" 
          stroke="url(#logoGradientFull)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none"
        />
        <path 
          d="M28 14 L32 20 L28 26" 
          stroke="url(#logoGradientFull)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          fill="none"
        />
        
        {/* DRY letters in center */}
        <text 
          x="20" 
          y="24" 
          textAnchor="middle" 
          fontSize="8" 
          fontWeight="bold" 
          fill="url(#logoGradientFull)"
          fontFamily="monospace"
        >
          DRY
        </text>
      </svg>
      
      <div>
        <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          DRY Developers
        </span>
        <div className="text-xs text-gray-400">Don't Repeat Yourself</div>
      </div>
    </div>
  );
}