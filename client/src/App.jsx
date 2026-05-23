import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import GigDetail from './pages/GigDetail';
import ProviderProfile from './pages/ProviderProfile';
import ClientDashboard from './pages/ClientDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import CreateGig from './pages/CreateGig';
import ModeratorPanel from './pages/ModeratorPanel';
import AdminDashboard from './pages/AdminDashboard';
import Analytics from './pages/Analytics';
import SystemHealth from './pages/SystemHealth';
import CategoryListing from './pages/CategoryListing';
import ForgotPassword from './pages/ForgotPassword';
import { FAQ, Contact, Terms, Privacy } from './pages/StaticPages';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/gigs/:slug" element={<GigDetail />} />
          <Route path="/provider/:id" element={<ProviderProfile />} />
          <Route path="/categories" element={<CategoryListing />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/client/dashboard" element={
            <ProtectedRoute roles={['client']}>
              <ClientDashboard />
            </ProtectedRoute>
          } />
          <Route path="/provider/dashboard" element={
            <ProtectedRoute roles={['provider']}>
              <ProviderDashboard />
            </ProtectedRoute>
          } />
          <Route path="/provider/gigs/create" element={
            <ProtectedRoute roles={['provider']}>
              <CreateGig />
            </ProtectedRoute>
          } />
          <Route path="/moderator" element={
            <ProtectedRoute roles={['moderator', 'admin', 'superadmin']}>
              <ModeratorPanel />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/analytics" element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <Analytics />
            </ProtectedRoute>
          } />
          <Route path="/admin/system-health" element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <SystemHealth />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
