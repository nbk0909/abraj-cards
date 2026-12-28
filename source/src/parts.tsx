import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ShimmerButton } from '@/components/ui/shimmer-button'

export const Glyph = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}><path d={d} /></svg>
)

/** الزر الذهبي: لون الفعل الوحيد في الصفحة. */
export function Gold({ children, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <ShimmerButton background="#ffd166" shimmerColor="#ffffff" shimmerDuration="3.6s" shimmerSize="0.09em" borderRadius="18px" className={`gold ${className}`} {...rest}>
      {children}
    </ShimmerButton>
  )
}

export const AURORA = ['#2ee6c5', '#8b6cff', '#ff8fd8', '#2ee6c5']
