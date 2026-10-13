import Cursor from '@/components/Cursor'
import Hero from '@/components/Hero'
import Grain from '@/components/atmosphere/Grain'
import CareTeam from '@/components/sections/CareTeam'
import Footer from '@/components/sections/Footer'
import Rituals from '@/components/sections/Rituals'
import Suites from '@/components/sections/Suites'
import Visit from '@/components/sections/Visit'

export default function Home() {
  return (
    <>
      <Cursor />
      <Grain />
      <main>
        <Hero />
        {/* Each section carries its own paw-print trail (components/atmosphere/PawTrail.tsx). */}
        <Suites />
        <Rituals />
        <CareTeam />
        <Visit />
      </main>
      <Footer />
    </>
  )
}
