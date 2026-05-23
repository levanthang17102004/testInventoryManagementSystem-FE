import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "Tổng quan", end: true },
  { to: "/departments", label: "Đơn vị / Bộ phận" },
  { to: "/warehouses", label: "Kho nhập" },
  { to: "/products", label: "Vật tư / Hàng hóa" },
  { to: "/receipts", label: "Phiếu nhập kho" },
];

export function Layout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Nhập kho</h1>
        <nav>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
