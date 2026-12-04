import { BookOpen } from 'lucide-react'
import { motion, type Variants } from 'motion/react'

import { Button } from '../components/Button'
import { copy } from '../data'
import { cx } from '../lib/cx'

const rise: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 260, damping: 28, delay: 0.05 + i * 0.08 },
  }),
}

/** The reference hero. `compact` (week and month views) drops the icon and shrinks the title so the grid fits. */
export function Hero({ onStart, compact = false }: { onStart: () => void; compact?: boolean }) {
  return (
    <section
      className={cx(
        'flex flex-col items-center px-4 text-center',
        compact ? 'pt-[clamp(8px,2vh,20px)] pb-6' : 'pt-[clamp(28px,8.5vh,77px)] pb-[clamp(24px,4.1vh,37px)]',
      )}
    >
      {!compact && (
        <motion.div variants={rise} initial="hidden" animate="show" custom={0}>
          <BookOpen className="size-[clamp(40px,5vh,52px)]" strokeWidth={1.9} aria-hidden />
        </motion.div>
      )}
      <motion.h1
        variants={rise}
        initial="hidden"
        animate="show"
        custom={1}
        className={cx(
          'font-display leading-[1.08] font-bold tracking-[-0.03em] text-balance',
          compact ? 'text-[clamp(34px,3.2vw,46px)]' : 'mt-[clamp(22px,5vh,46px)] text-[clamp(48px,4.8vw,69px)]',
        )}
      >
        {copy.headline}
      </motion.h1>
      <motion.p
        variants={rise}
        initial="hidden"
        animate="show"
        custom={2}
        className="mt-[14px] max-w-[34ch] text-[clamp(16px,1.3vw,18px)] leading-[1.45] text-white/78 sm:max-w-none"
      >
        {copy.subcopy}
      </motion.p>
      <motion.div variants={rise} initial="hidden" animate="show" custom={3} className={compact ? 'mt-4' : 'mt-[22px]'}>
        <Button variant="pill" size={compact ? 'md' : 'lg'} onClick={onStart} className={compact ? 'px-6' : undefined}>
          {copy.cta}
        </Button>
      </motion.div>
    </section>
  )
}
