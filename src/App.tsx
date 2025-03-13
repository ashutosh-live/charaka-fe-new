import { Routes, Route, Navigate } from 'react-router-dom';
import './assets/css/bootstrap.min.css';
import './assets/css/style.css';
import { BaseLayout, PrivateLayout } from './components/Layout';
import { Dashboard } from './Pages/Dashboard';
import { NotFound } from './Pages/NotFound';
import { LogIn, ForgotPassword, ResetPassword, VerifyOtp } from './Pages/Auth';
import {
  AddProduct,
  EditProduct,
  UploadLabel,
  MyProductList,
  ProductDetail,
  TrendingProducts,
  MySharedProducts,
  ProductAdditiveReplacementLogs,
  ProductFormulationLogs,
} from './Pages/Product';
import {
  SearchReplacement,
  PlantDetail,
  ReplacementDetail,
  Plants,
  SearchPlantPreparation,
  SearchAdditive,
} from './Pages/Plant';
import { ChangePassword, EditProfile } from './Pages/User';
import { Additives } from './Pages/Additives';
import { ProductAdditiveReplacementGroupLogs } from './Pages/Product/ProductAdditiveReplacementGroupLogs';
import Reports from './Pages/Reports/Reports';
import { ComparisonFormulation } from './Pages/Product/ComparisonFormulation';
import Notification from './Pages/Notifications/Notification'
import { ViewComparedFormulation } from './components/Product/ComparedFormulations/viewComparedFormulation';
import AddFormulationLogTest from './Pages/Test/AddFormulationLogTest';
import DualTrioTestReport from './components/Product/ProductFormulationDetail/SensoryEvaluations/Reports/DuoTrioTestReport';
import TriangleTestReport from './components/Product/ProductFormulationDetail/SensoryEvaluations/Reports/TriangleTestReport';
import HeadonicTestReport from './components/Product/ProductFormulationDetail/SensoryEvaluations/Reports/HedonicTestReport';
import { BulkUpdateFormulation } from './Pages/Product/bulkUpdateFormulations';
import { SingleFormulation } from './Pages/Product/SingleFormulation';
import DocumentSearch from './Pages/DocumentSearch/DocumentSearch';

const App = () => (
  <Routes>
    <Route element={<BaseLayout />}>
      <Route path="/login" element={<LogIn />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      <Route path="/verifyOtp" element={<VerifyOtp />} />
      <Route path="/resetPassword" element={<ResetPassword />} />
    </Route>

    <Route path="/test/:formulationId/:test_id" element={<AddFormulationLogTest />} />
    <Route element={<PrivateLayout />}>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Product Route Start*/}
      <Route path="/products" element={<MyProductList />} />
      <Route path="/sharedProducts" element={<MySharedProducts />} />
      <Route path="/productDetail/:product_id" element={<ProductDetail />} />
      <Route
        path="/productReplacementLog/:product_id/:product_replacement_additive_id"
        element={<ProductAdditiveReplacementLogs />}
      />
      <Route
        path="/productReplacementGroupLog/:productId/:productReplacementGroupAdditiveId"
        element={<ProductAdditiveReplacementGroupLogs />}
      />
      <Route
        path="/productFormulationLog/:productId/:productFormulationId"
        element={<ProductFormulationLogs />}
      />
      <Route
        path="/searchReplacement/:product_id"
        element={<SearchReplacement />}
      />
       <Route
        path="/addsearchReplacement/:product_id"
        element={<SearchReplacement/>}
      />
       <Route
        path="/searchPlantPreparation/:product_id"
        element={<SearchPlantPreparation/>}
      />
       <Route
        path="/SearchAdditive/:product_id"
        element={<SearchAdditive/>}
      />      
         <Route
        path="/notifications"
        element={<Notification/>}
      />
      <Route
        path="/searchReplacement/:product_id/detail/:plant_replacement_id"
        element={<ReplacementDetail />}
      />
      <Route path="/addProduct" element={<AddProduct />} />
      <Route path="/editProduct/:product_id" element={<EditProduct />} />
      <Route path="/uploadLabel/:product_id" element={<UploadLabel />} />
      <Route path="/trendingProducts" element={<TrendingProducts />} />
      {/* Product Route End*/}

      {/* User Route End*/}
      <Route path="/changePassword" element={<ChangePassword />} />
      <Route path="/editProfile" element={<EditProfile />} />
      {/* User Route End*/}
      <Route
        path="/comparedFormulation"
        element={<ComparisonFormulation />}
      />
      <Route
        path="/singleFormulation"
        element={<SingleFormulation />}
      />
      <Route
        path="/updateFormulation"
        element={<BulkUpdateFormulation />}
      />
      {/* Plant Route End*/}
      <Route path="/plantDetail/:product_id" element={<PlantDetail />} />
      {/* Plant Route End*/}

      {/* Additive Route Start*/}
      <Route path="/additives" element={<Additives />} />
      {/* Additive Route End*/}

      {/* Additive Route Start*/}
      <Route path="/plants" element={<Plants />} />
      {/* Additive Route End*/}

      {/* Reports Route Start*/}
      <Route path="/reports" element={<Reports />} />
      {/* Reports Route End*/}
      <Route path="/test/:formulationId/:test_id/duo-trio-report" element={<DualTrioTestReport />} />
      <Route path="/test/:formulationId/:test_id/triangle-report" element={<TriangleTestReport />} />
      <Route path="/test/:formulationId/:test_id/:product_id/hedonic-test" element={<HeadonicTestReport />} />
      {/* Compared Formulations Route Start*/}
      <Route path='/viewComparedFormulation/:compared_formulation_id' element={<ViewComparedFormulation />}/>
      {/* Compared Formulations Route End*/}
      <Route path='/document-search' element={<DocumentSearch />}/>
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
);

export default App;
