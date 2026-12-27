// Admin CMS layout: persistent sidebar navigation and routes for every management page.
import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import {
  Award,
  BookOpen,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  ListChecks,
  PlaySquare,
  Settings,
} from "lucide-react";
import Dashboard from "./pages/Dashboard.jsx";
import Applications from "./pages/Applications.jsx";
import SiteSettings from "./pages/SiteSettings.jsx";
import Reasons from "./pages/Reasons.jsx";
import ServicesCms from "./pages/ServicesCms.jsx";
import DemosCms from "./pages/DemosCms.jsx";
import CelebrationsCms from "./pages/CelebrationsCms.jsx";
import MediaLibrary from "./pages/MediaLibrary.jsx";
import { assetUrl } from "./api.js";

const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || "http://127.0.0.1:5173";

export default function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src={assetUrl("/uploads/wintech-logo.jpg")} alt="Wintech India" />
          <div>
            <strong>Wintech India</strong>
            <span>Admin CMS</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Admin navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/applications" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Inbox size={18} /> Applications
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Settings size={18} /> Site Settings
          </NavLink>
          <NavLink to="/reasons" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <ListChecks size={18} /> Why Join List
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <BookOpen size={18} /> Courses / Services
          </NavLink>
          <NavLink to="/demos" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <PlaySquare size={18} /> Demo Videos
          </NavLink>
          <NavLink to="/celebrations" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Award size={18} /> Celebrations & Friends
          </NavLink>
          <NavLink to="/media" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <ImageIcon size={18} /> Photos & Media
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noreferrer"
            className="btn btn-accent btn-sm"
            style={{ width: "100%" }}
          >
            Open Live Website <ExternalLink size={14} />
          </a>
        </div>
      </aside>

      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard websiteUrl={WEBSITE_URL} />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/settings" element={<SiteSettings />} />
          <Route path="/reasons" element={<Reasons />} />
          <Route path="/services" element={<ServicesCms />} />
          <Route path="/demos" element={<DemosCms />} />
          <Route path="/celebrations" element={<CelebrationsCms />} />
          <Route path="/media" element={<MediaLibrary />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
