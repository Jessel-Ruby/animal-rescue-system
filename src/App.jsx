
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import StaffLayout from './components/StaffLayout'
import { rolesFor } from './lib/staffPages'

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
import HowToAdopt from './pages/HowToAdopt'
import HowToFoster from './pages/HowToFoster'
import RabiesHelpline from './pages/RabiesHelpline'
import Gallery from './pages/Gallery'
import SuccessStories from './pages/SuccessStories'
import PublicAlumni from './pages/Alumni'
import Donate from './pages/Donate'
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
import StaffAlumni from './pages/staff/Alumni'
import MyHome from './pages/staff/MyHome'
import Inbox from './pages/staff/Inbox'
import Admin from './pages/staff/Admin'

function App() {
  // Login and role check first, then the sidebar around the page
  const staff = (element, path) => (
    <ProtectedRoute roles={rolesFor(path)}>
      <StaffLayout>{element}</StaffLayout>
    </ProtectedRoute>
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
          <Route path="/how-to-adopt" element={<HowToAdopt />} />
          <Route path="/how-to-foster" element={<HowToFoster />} />
          <Route path="/rabies-helpline" element={<RabiesHelpline />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/success-stories" element={<SuccessStories />} />
          <Route path="/alumni" element={<PublicAlumni />} />
          <Route path="/donate" element={<Donate />} />

          <Route path="/staff/login" element={<Login />} />
          <Route path="/staff/dashboard" element={staff(<Dashboard />, '/staff/dashboard')} />
          <Route path="/staff/requests" element={staff(<Requests />, '/staff/requests')} />
          <Route path="/staff/animals" element={staff(<Animals />, '/staff/animals')} />
          <Route path="/staff/animals/:id" element={staff(<AnimalProfile />, '/staff/animals')} />
          <Route path="/staff/medical" element={staff(<Medical />, '/staff/medical')} />
          <Route path="/staff/vaccinations" element={staff(<Vaccinations />, '/staff/vaccinations')} />
          <Route path="/staff/foster" element={staff(<Foster />, '/staff/foster')} />
          <Route path="/staff/adoptions" element={staff(<Adoptions />, '/staff/adoptions')} />
          <Route path="/staff/signups" element={staff(<Signups />, '/staff/signups')} />
          <Route path="/staff/sponsorships" element={staff(<Sponsorships />, '/staff/sponsorships')} />
          <Route path="/staff/alumni" element={staff(<StaffAlumni />, '/staff/alumni')} />
          <Route path="/staff/my-home" element={staff(<MyHome />, '/staff/my-home')} />
          <Route path="/staff/inbox" element={staff(<Inbox />, '/staff/inbox')} />
          <Route path="/staff/admin" element={staff(<Admin />, '/staff/admin')} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer />
    </div>
  )
}

export default App
