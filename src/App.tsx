import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Bookings from './components/Bookings';
import Rooms from './components/Rooms';
import Guests from './components/Guests';
import Staff from './components/Staff';
import RolesAccess from './components/RolesAccess';
import Billing from './components/Billing';
import Tables from './components/Tables';
import FoodMenu from './components/FoodMenu';
import Cafe from './components/Cafe';
import Reports from './components/Reports';
import Settings from './components/Settings';
import PasswordReset from './components/PasswordReset';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import './styles/styles.css'

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/rooms" element={<Rooms />} />
              <Route path="/guests" element={<Guests />} />
              <Route path="/tables" element={<Tables />} />
              <Route path="/food-menu" element={<FoodMenu />} />
              <Route path="/cafe" element={<Cafe />} />
              <Route path="/staff" element={<Staff />} />
              <Route path="/roles" element={<RolesAccess />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/password-reset" element={<PasswordReset />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
