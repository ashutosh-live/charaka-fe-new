import { Routes, Route, Navigate } from 'react-router-dom';
import "./assets/css/bootstrap.min.css";
import "./assets/css/style.css";
import FindReplacement from "./components/Product/FindReplacement";
import AddManuallyIdentity from "./components/AddManuallyIdentity";
import { BaseLayout, PrivateLayout } from './components/Layout';
import { Dashboard } from './Pages/Dashboard';
import { NotFound } from './Pages/NotFound';
import { LogIn, ForgotPassword, ResetPassword, VerifyOtp } from "./Pages/Auth";
import { AddProduct, EditProduct, UploadLabel, Products, ProductDetail } from "./Pages/Product";
import { ChangePassword, EditProfile } from "./Pages/User";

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
      {/* Product Route Start*/}
        <Route path="/products" element={<Products />} />
        <Route path="/productDetail/:id" element={<ProductDetail />} />
        <Route path="/findReplacement" element={<FindReplacement />} />
        <Route path="/addProduct" element={<AddProduct />} />
        <Route path="/editProduct/:id" element={<EditProduct />} />
        <Route path="/uploadLabel/:id" element={<UploadLabel />} />
        <Route path="/addManuallyIdentity" element={<AddManuallyIdentity />} />
      {/* Product Route End*/}
      {/* User Route End*/}
        <Route path="/changePassword" element={<ChangePassword />} />
        <Route path="/editProfile" element={<EditProfile />} />
      {/* User Route End*/}
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;
