import { AvatarStage } from './components/avatar/AvatarStage'
import { ChatPlaceholder } from './components/interaction/ChatPlaceholder'
import { AvatarControls } from './components/interaction/AvatarControls'
import { WelcomeMessage } from './components/interaction/WelcomeMessage'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { About } from './components/sections/About'
import { Roadmap } from './components/sections/Roadmap'
import { useAvatarSource } from './hooks/useAvatarSource'

export default function App() {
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
            <AvatarStage avatar={avatar} />
          </div>
          <div className="hero-emotion">
            <AvatarControls />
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
