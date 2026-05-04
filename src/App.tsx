import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/Auth/LoginPage';
import VerifyOTPPage from './pages/Auth/VerifyOTPPage';
import Dashboard from './pages/Dashboard';
import CreateFundraiser from './pages/CreateFundraiser';
import FundraiserDetail from './pages/FundraiserDetail';
import LiveFundraisingMode from './pages/LiveFundraisingMode';
import ProfilePage from './pages/ProfilePage';
import ExplorePage from './pages/ExplorePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="verify-otp" element={<VerifyOTPPage />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="create" element={<CreateFundraiser />} />
          <Route path="fundraiser/:id" element={<FundraiserDetail />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="/fundraiser/:id/live" element={<LiveFundraisingMode />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
