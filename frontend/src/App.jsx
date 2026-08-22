import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { WalletProvider } from './ux/context/WalletContext'
import Layout from './ui/components/Layout'
import Home from './ui/pages/Home'
import Send from './ui/pages/Send'
import Receive from './ui/pages/Receive'
import Deposit from './ui/pages/Deposit'
import ActivityPage from './ui/pages/Activity'
import Settings from './ui/pages/Settings'
import Contact from './ui/pages/Contact'

function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="send" element={<Send />} />
            <Route path="receive" element={<Receive />} />
            <Route path="deposit" element={<Deposit />} />
            <Route path="activity" element={<ActivityPage />} />
            <Route path="settings" element={<Settings />} />
            <Route path="contact" element={<Contact />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WalletProvider>
  )
}

export default App
