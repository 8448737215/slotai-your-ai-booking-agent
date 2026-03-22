import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
  hideText?: boolean;
}

export function Logo({ className, iconClassName, textClassName, hideText = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(
        "relative flex items-center justify-center shrink-0 overflow-hidden",
        "w-8 h-8 rounded-xl",
        "bg-gradient-to-b from-indigo-500 to-indigo-600 shadow-[0_2px_10px_rgba(99,102,241,0.3)]",
        iconClassName
      )}>
        {/* Subtle inner glow */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/40"></div>
        
        {/* Abstract AI / Network / Sparkle Icon */}
        <div className="relative z-10 text-white flex flex-col items-center justify-center w-full h-full">
            <svg viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] stroke-white stroke-[2] stroke-linecap-round stroke-linejoin-round">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
              <path d="M5 3v4M3 5h4"/>
            </svg>
        </div>
      </div>
      {!hideText && (
        <span className={cn("font-heading font-black tracking-tight text-xl text-neutral-900 mt-[2px]", textClassName)}>
          Slot<span className="text-indigo-600">AI</span>
        </span>
      )}
    </div>
  );
}
