import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard  from './pages/EmployeeDashboard';
import PrivateRoutes from './utils/PrivateRoutes';
import RoleBaseRoutes from './utils/RoleBaseRoutes';
import AdminSummary from './components/Dashboard/AdminSummary';
import EmployeeSummary from './components/Dashboard/EmployeeSummary';

// Utilisateurs généraux
import List from './components/user/List';
import Add from './components/user/Add';
import Edit from './components/user/Edit';
import View from './components/user/View';
import ViewOn from './components/user/ViewOn';

// LIVREURS (Spécialisés)
import ListDelivery from './components/delivery/ListDelivery';
import AddDelivery from './components/delivery/AddDelivery';
import EditDelivery from './components/delivery/EditDelivery';
import ViewDelivery from './components/delivery/ViewDelivery';

import EmpServiceListPost from './components/product/EmpServiceListPost';
import EmpServiceList from './components/product/EmpServiceList';
import Settings from './components/Settings';
import ErrorDashboard from './pages/ErrorDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerSummary from './components/Dashboard/CustomerSummary';
import CustomerViewService from './components/product/CustomerViewService';
import CustomerViewServicePost from './components/product/CustomerViewServicePost';
import CustomerSettings from './components/CustomerSettings';
import CustomerSummaryPost from './components/Dashboard/CustomerSummaryPost';
import Inscription from './pages/Inscription';
import EmpViewServicePost from './components/product/EmpViewServicePost';
import ProductList from './components/product/ProductList';
import ViewProduct from './components/product/ViewProduct.jsx';

import PickupDetailsForm from './utils/AdminOrderHelper';
import AddProduct from './components/product/AddProduct';
import ListCategory from './components/category/List';
import AddCategory from './components/category/Add';
import EditCategory from './components/category/Edit';
import EditProduct from './components/product/EditProduct';
import AddCountry from './components/country/Add.jsx';
import EditCountry from './components/country/Edit.jsx';
import ListCountry from './components/country/List.jsx';
import AdminOrderList from './components/order/List.jsx';
import AdminViewOrder from './components/order/View.jsx';
import AddOrder from './components/order/Add.jsx';
import AdminPartnerList from './components/partner/List.jsx';
import AdminPartnerDetails from './components/partner/View.jsx';
import AddPartner from './components/partner/Add.jsx';
import AddVehicule from './components/vehicule/Add.jsx';
import ListVehicule from './components/vehicule/List.jsx';
import EditVehicule from './components/vehicule/Edit.jsx';
import EditPartner from './components/partner/Edit.jsx';
import AddVehiculePartner from './components/partner/AddVehiculePartner.jsx';
import AddDeliveryUser from './components/partner/AddDeliveryUser.jsx';
import AddZone from './components/zone/Add.jsx';
import ListZone from './components/zone/List.jsx';
import EditZone from './components/zone/Edit.jsx';
import LinkZoneToPartner from './components/partner/AddDeliveryZone.jsx';
import AddRate from './components/partner/AddRatePartner.jsx';
import UpdateRate from './components/partner/UpdateRatePartner.jsx';
import TaskList from './components/partner/ListTasks.jsx';
import ListSeller from './components/seller/ListSeller.jsx';
import AddSeller from './components/seller/AddSeller.jsx';
import EditSeller from './components/seller/EditSeller.jsx';
import ViewSeller from './components/seller/ViewSeller.jsx';

// ========================================================
// ✅ 1. IMPORTS DES NOUVEAUX COMPOSANTS LIVRAISON (Dossier tasks)
// On utilise des noms spécifiques pour ne pas écraser les autres "List", "Add", etc.
// ========================================================
import ListLivraison from './components/tasks/List.jsx';
import AddLivraison from './components/tasks/Add.jsx';
import EditLivraison from './components/tasks/Edit.jsx';
import ViewLivraison from './components/tasks/View.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirection par défaut */}
        <Route path="/" element={<Navigate to="/admin-dashboard" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/inscription" element={<Inscription />} />

        {/* Routes Admin */}
        <Route
          path="/admin-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole="admin">
                <AdminDashboard />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={<AdminSummary />} />
          
          {/* MANAGEMENT UTILISATEURS GÉNÉRAUX */}
          <Route path="/admin-dashboard/users" element={<List />} />
          <Route path="/admin-dashboard/add-user/" element={<Add />} />
          <Route path="/admin-dashboard/users/edit/:id" element={<Edit />} />
          <Route path="/admin-dashboard/users/:id" element={<View />} />

          {/* MANAGEMENT LIVREURS (ROUTES DÉDIÉES) */}
          <Route path="/admin-dashboard/delivery" element={<ListDelivery />} />
          <Route path="/admin-dashboard/add-delivery" element={<AddDelivery />} />
          <Route path="/admin-dashboard/delivery/edit/:id" element={<EditDelivery />} />
          <Route path="/admin-dashboard/delivery/:id" element={<ViewDelivery />} />


          {/* MANAGEMENT VENDEURS (ROUTES DÉDIÉES) */}
          <Route path="/admin-dashboard/seller" element={<ListSeller />} />
          <Route path="/admin-dashboard/add-seller" element={<AddSeller />} />
          <Route path="/admin-dashboard/seller/edit/:id" element={<EditSeller />} />
          <Route path="/admin-dashboard/seller/:id" element={<ViewSeller />} />

          <Route path="/admin-dashboard/category" element={<ListCategory />} />
          <Route path="/admin-dashboard/add-category/" element={<AddCategory />} />
          <Route path="/admin-dashboard/category/edit/:id" element={<EditCategory />} />

          <Route path="/admin-dashboard/country" element={<ListCountry />} />
          <Route path="/admin-dashboard/add-country/" element={<AddCountry />} />
          <Route path="/admin-dashboard/country/edit/:id" element={<EditCountry />} />

          <Route path="/admin-dashboard/product" element={<ProductList/>} />
          <Route path="/admin-dashboard/add-product" element={<AddProduct/>} />
          <Route path="/admin-dashboard/product/:id" element={<ViewProduct />} />
          <Route path="/admin-dashboard/update-product/:id" element={<EditProduct />} />

          <Route path="/admin-dashboard/add-commande" element={<AddOrder/>} />
          <Route path="/admin-dashboard/commande" element={<AdminOrderList/>} />
          <Route path="/admin-dashboard/commande/:id" element={<AdminViewOrder/>} />

          <Route path="/admin-dashboard/add-partner" element={<AddPartner/>} />
          <Route path="/admin-dashboard/partner" element={<AdminPartnerList/>} />
          <Route path="/admin-dashboard/partner/:id" element={<AdminPartnerDetails/>} />
          <Route path="/admin-dashboard/partner/:id/edit" element={<EditPartner/>} />

          <Route path="/admin-dashboard/partner/addVehicule/:id" element={<AddVehiculePartner/>} />
          <Route path="/admin-dashboard/partner/addDelivery/:id" element={<AddDeliveryUser/>} />
         
          <Route path="/admin-dashboard/add-vehicule" element={<AddVehicule/>} />
          <Route path="/admin-dashboard/vehicule" element={<ListVehicule/>} />
          <Route path="/admin-dashboard/edit-vehicule/:id" element={<EditVehicule/>} />
          
         {/* VOTRE ANCIENNE ROUTE TASKS (PARTENAIRES) RESTE INTACTE ICI */}
          <Route path="/admin-dashboard/tasks" element={<TaskList/>} />

          {/* ======================================================== */}
          {/* ✅ NOUVELLES ROUTES POUR LE MODULE LIVRAISON (AVEC ADMIN) */}
          {/* ======================================================== */}
          <Route path="/admin-dashboard/livraisons" element={<ListLivraison />} />
          <Route path="/admin-dashboard/add-livraison" element={<AddLivraison />} />
          <Route path="/admin-dashboard/livraisons/edit/:id" element={<EditLivraison />} />
          <Route path="/admin-dashboard/livraisons/:id" element={<ViewLivraison />} />
          <Route path="/admin-dashboard/add-zone/:id" element={<LinkZoneToPartner/>} />

          <Route path="/admin-dashboard/add-zone" element={<AddZone/>} />
          <Route path="/admin-dashboard/zone" element={<ListZone/>} />
          <Route path="/admin-dashboard/edit-zone/:id" element={<EditZone/>} />

          <Route path="/admin-dashboard/add-rate/:id" element={<AddRate/>} />
          <Route path="/admin-dashboard/edit-rate/:id" element={<UpdateRate/>} />

          <Route path="/admin-dashboard/commande/:id/pickup-details" element={<PickupDetailsForm/>} />
          <Route path="/admin-dashboard/settings" element={<Settings />} />
        </Route>

        <Route
          path="/employee-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole="employee">
                <EmployeeDashboard />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
            <Route index element={<EmployeeSummary />} />
            <Route path="/employee-dashboard/settings" element={<Settings />} />
            <Route path="/employee-dashboard/service" element={<EmpServiceList/>} />
            <Route path="/employee-dashboard/servicepost" element={<EmpServiceListPost/>} />
            <Route path="/employee-dashboard/tache/:id" element={<EmpViewServicePost/>} />
        </Route>

        <Route
          path="/customer-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole="customer">
                <CustomerDashboard/>
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
            <Route index element={<CustomerSummary />} />
            <Route path="/customer-dashboard/servicepost" element={<CustomerSummaryPost/>} />
            <Route path="/customer-dashboard/service/:id" element={<CustomerViewService />} />
            <Route path="/customer-dashboard/servicepost/:id" element={<CustomerViewServicePost />} />
            <Route path="/customer-dashboard/service/user/:id" element={<ViewOn />} />
            <Route path="/customer-dashboard/settings" element={<CustomerSettings />} />
        </Route>

        <Route path="/unautorized-dashboard" element={<ErrorDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;