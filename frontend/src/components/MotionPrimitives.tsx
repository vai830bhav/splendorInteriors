import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function RevealSection({
  children,
  className = '',
  delay = 0,
  yOffset = 20,
}: RevealSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
}

export function StaggerGrid({ children, className = '' }: StaggerGridProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.48, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionTo?: string;
  centered?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
  centered = false,
}: SectionHeaderProps) {
  if (centered) {
    return (
      <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-2.5">
        <div className="inline-flex items-center gap-2 sm:gap-2.5">
          <span className="w-5 sm:w-6 h-px bg-[#B5945B]/70" />
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#94743D] font-semibold">
            {eyebrow}
          </p>
          <span className="w-5 sm:w-6 h-px bg-[#B5945B]/70" />
        </div>
        <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-semibold text-[#1F1A17] leading-tight">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-[#6E6259] leading-relaxed">{subtitle}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
      <div className="space-y-1.5 min-w-0">
        <div className="inline-flex items-center gap-2">
          <span className="w-5 h-px bg-[#B5945B]" />
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#94743D] font-semibold">
            {eyebrow}
          </p>
        </div>
        <h2 className="font-display text-2xl sm:text-4xl font-semibold text-[#1F1A17] leading-tight">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-[#6E6259] max-w-xl">{subtitle}</p>}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C1E16] hover:text-[#94743D] transition-colors shrink-0"
        >
          {actionLabel}
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
