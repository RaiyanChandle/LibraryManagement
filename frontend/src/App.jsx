import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import SelectRolePage from "./pages/SelectRolePage";
import LibrarianSigninPage from "./pages/librarian/LibrarianSigninPage";
import LibrarianSignupPage from "./pages/librarian/LibrarianSignupPage";
import LibrarianDashboardPage, { DashboardContent } from "./pages/librarian/LibrarianDashboardPage";
import BooksPage from "./pages/librarian/BooksPage";
import MembersPage from "./pages/librarian/MembersPage";
import TransactionsPage from "./pages/librarian/TransactionsPage";
import ProfilePage from "./pages/librarian/ProfilePage";
import SettingsPage from "./pages/librarian/SettingsPage";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/select-role" element={<SelectRolePage />} />
        <Route path="/librarian/signup" element={<LibrarianSignupPage />} />
        <Route path="/librarian/signin" element={<LibrarianSigninPage />} />
        <Route path="/librarian/dashboard/*" element={<LibrarianDashboardPage />}>
          <Route index element={<DashboardContent />} />
          <Route path="books" element={<BooksPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
