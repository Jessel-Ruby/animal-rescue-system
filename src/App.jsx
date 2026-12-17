
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import ComingSoon from './components/ComingSoon'

import Home from './pages/Home'
import Health from './pages/Health'
import ReportAnimal from './pages/ReportAnimal'
import TrackRequest from './pages/TrackRequest'
import Adopt from './pages/Adopt'
import AdoptionStatus from './pages/AdoptionStatus'
import GetInvolved from './pages/GetInvolved'
import Volunteer from './pages/Volunteer'
import BecomeFoster from './pages/BecomeFoster'
import Sponsor from './pages/Sponsor'
import About from './pages/About'
import Contact from './pages/Contact'
import FAQs from './pages/FAQs'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import DonationRefund from './pages/DonationRefund'
import NotFound from './pages/NotFound'

import Login from './pages/staff/Login'
import Dashboard from './pages/staff/Dashboard'
import Requests from './pages/staff/Requests'
import Animals from './pages/staff/Animals'
import AnimalProfile from './pages/staff/AnimalProfile'
import Medical from './pages/staff/Medical'
import Vaccinations from './pages/staff/Vaccinations'
import Foster from './pages/staff/Foster'
import Adoptions from './pages/staff/Adoptions'
import Signups from './pages/staff/Signups'
import Sponsorships from './pages/staff/Sponsorships'
import Alumni from './pages/staff/Alumni'
import MyHome from './pages/staff/MyHome'
import Inbox from './pages/staff/Inbox'

function App() {
  const staff = (element) => (
    <ProtectedRoute>{element}</ProtectedRoute>
  )

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/health" element={<Health />} />
          <Route path="/report" element={<ReportAnimal />} />
          <Route path="/track" element={<TrackRequest />} />
          <Route path="/adopt" element={<Adopt />} />
          <Route path="/adoption-status" element={<AdoptionStatus />} />
          <Route path="/get-involved" element={<GetInvolved />} />
          <Route path="/volunteer" element={<Volunteer />} />
          <Route path="/become-foster" element={<BecomeFoster />} />
          <Route path="/sponsor" element={<Sponsor />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/donation-refund" element={<DonationRefund />} />
          <Route path="/how-to-adopt" element={<ComingSoon title="How to adopt" />} />
          <Route path="/how-to-foster" element={<ComingSoon title="How to foster" />} />
          <Route path="/rabies-helpline" element={<ComingSoon title="Rabies helpline" />} />
          <Route path="/gallery" element={<ComingSoon title="Gallery" />} />
          <Route path="/success-stories" element={<ComingSoon title="Success stories" />} />
          <Route path="/alumni" element={<ComingSoon title="Alumni" />} />
          <Route path="/donate" element={<ComingSoon title="Donate" />} />

          <Route path="/staff/login" element={<Login />} />
          <Route path="/staff/dashboard" element={staff(<Dashboard />)} />
          <Route path="/staff/requests" element={staff(<Requests />)} />
          <Route path="/staff/animals" element={staff(<Animals />)} />
          <Route path="/staff/animals/:id" element={staff(<AnimalProfile />)} />
          <Route path="/staff/medical" element={staff(<Medical />)} />
          <Route path="/staff/vaccinations" element={staff(<Vaccinations />)} />
          <Route path="/staff/foster" element={staff(<Foster />)} />
          <Route path="/staff/adoptions" element={staff(<Adoptions />)} />
          <Route path="/staff/signups" element={staff(<Signups />)} />
          <Route path="/staff/sponsorships" element={staff(<Sponsorships />)} />
          <Route path="/staff/alumni" element={staff(<Alumni />)} />
          <Route path="/staff/my-home" element={staff(<MyHome />)} />
          <Route path="/staff/inbox" element={staff(<Inbox />)} />
          <Route path="/staff/admin" element={staff(<ComingSoon title="Admin" />)} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer />
    </div>
  )
}

export default App
