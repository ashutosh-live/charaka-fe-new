import { Routes, Route, Navigate } from 'react-router-dom';
import "./css/style.css";
import "./css/bootstrap.min.css";

import LogIn from './components/LogIn';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import { BaseLayout, PrivateLayout } from './components/Layouts';
import Dashboard from './components/Dashboard';
import NotFound from './components/NotFound';
import Products from "./components/Products";
import FindReplacement from "./components/FindReplacement";
import AddProduct from "./components/AddProduct";
import AddManuallyIdentity from "./components/AddManuallyIdentity";
import VerifyOtp from "./components/VerifyOtp";

const App = () => (
  <Routes>
    <Route element={<BaseLayout />}>
      <Route path="/login" element={<LogIn />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      <Route path="/verifyOtp" element={<VerifyOtp />} />
      <Route path="/resetPassword" element={<ResetPassword />} />
    </Route>
    <Route element={<PrivateLayout />}>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/product" element={<Products />} />
      <Route path="/findReplacement" element={<FindReplacement />} />
      <Route path="/addProduct" element={<AddProduct />} />
      <Route path="/addManuallyIdentity" element={<AddManuallyIdentity />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;
