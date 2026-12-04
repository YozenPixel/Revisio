import { BookOpen } from 'lucide-react'

import { Link } from '../lib/router'

export function Logo({ label }: { label: string }) {
  return (
    <Link href="/" className="inline-flex min-h-10 items-center gap-[11px] rounded-[10px] text-white">
      <BookOpen size={22} strokeWidth={2} aria-hidden />
      <span className="text-[19px] font-semibold tracking-[-0.02em] whitespace-nowrap">{label}</span>
    </Link>
  )
}
