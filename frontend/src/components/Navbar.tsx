import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">
        ข้ามไปยังเนื้อหาหลัก
      </a>
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          <span aria-hidden="true">☕</span>
          <span>Lanna Brew Coffee</span>
        </NavLink>

        <nav aria-label="เมนูหลัก">
          <ul className="nav-links">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                สั่งเครื่องดื่ม
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/orderlist"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                รายการบิล
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/products"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                จัดการเมนู
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
