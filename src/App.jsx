
import { Routes, Route, Link } from 'react-router-dom';
import AdminLogin from './pages/auth/AdminLogin';
import Home from './pages/Home';
import AdminPanel from './pages/AdminPanel';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import ResetPasswordSuccess from './pages/auth/ResetPasswordSuccess';
import Layout from './components/layout/Layout';

function App() {

  return (
    // <Router>
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/reset-password/success" element={<ResetPasswordSuccess />} />
          <Route path="/admin-panel" element={<AdminPanel />} />
        </Route>
      </Routes>
    </>
    // </Router>
  )
}

export default App
