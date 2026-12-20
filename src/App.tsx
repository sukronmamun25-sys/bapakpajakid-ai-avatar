import { useState } from 'react'
import { AvatarStage } from './components/avatar/AvatarStage'
import { ChatPlaceholder } from './components/interaction/ChatPlaceholder'
import { EmotionIndicator } from './components/interaction/EmotionIndicator'
import { WelcomeMessage } from './components/interaction/WelcomeMessage'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { About } from './components/sections/About'
import { Roadmap } from './components/sections/Roadmap'
import { DEFAULT_EMOTION, EMOTIONS } from './data/emotions'
import { useAvatarSource } from './hooks/useAvatarSource'
import type { EmotionId } from './types/avatar'

export default function App() {
  const [emotion, setEmotion] = useState<EmotionId>(DEFAULT_EMOTION)
  const avatar = useAvatarSource()

  return (
    <>
      <a className="skip-link" href="#main">
        Langsung ke isi
      </a>
      <Header />
      <main id="main">
        <div id="top" className="hero container">
          <div className="hero-welcome">
            <WelcomeMessage />
          </div>
          <div className="hero-stage">
            <AvatarStage avatar={avatar} face={EMOTIONS[emotion].face} />
          </div>
          <div className="hero-emotion">
            <EmotionIndicator current={emotion} onChange={setEmotion} canPreview={avatar.source !== 'model'} />
          </div>
          <div className="hero-chat">
            <ChatPlaceholder />
          </div>
        </div>
        <About />
        <Roadmap />
      </main>
      <Footer />
    </>
  )
}
