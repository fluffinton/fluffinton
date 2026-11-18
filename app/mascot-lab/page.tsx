import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import MascotLab from '@/components/mascot/MascotLab'

export const metadata: Metadata = {
  title: 'Mascot lab - Fluffinton',
  robots: { index: false, follow: false },
}

/** Dev-only review board for the mascot rig: every pose × expression × theme. */
export default function MascotLabPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <MascotLab />
}
