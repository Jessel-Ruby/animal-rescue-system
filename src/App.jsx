
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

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

import Login from './pages/staff/Login'
import Dashboard from './pages/staff/Dashboard'
import Requests from './pages/staff/Requests'
import Animals from './pages/staff/Animals'
import AnimalProfile from './pages/staff/AnimalProfile'
import Medical from './pages/staff/Medical'
import Vaccinations from './pages/staff/Vaccinations'
import Foster from './pages/staff/Foster'
import Adoptions from './pages/staff/Adoptions'

function App() {
  const staff = (element) => (
    <ProtectedRoute>{element}</ProtectedRoute>
  )

  return (
    <>
      <Navbar />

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

        <Route path="/staff/login" element={<Login />} />
        <Route path="/staff/dashboard" element={staff(<Dashboard />)} />
        <Route path="/staff/requests" element={staff(<Requests />)} />
        <Route path="/staff/animals" element={staff(<Animals />)} />
        <Route path="/staff/animals/:id" element={staff(<AnimalProfile />)} />
        <Route path="/staff/medical" element={staff(<Medical />)} />
        <Route path="/staff/vaccinations" element={staff(<Vaccinations />)} />
        <Route path="/staff/foster" element={staff(<Foster />)} />
        <Route path="/staff/adoptions" element={staff(<Adoptions />)} />
      </Routes>
    </>
  )
}

export default App
