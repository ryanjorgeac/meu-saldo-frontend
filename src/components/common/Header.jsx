import { NavLink, Link, useLocation } from "react-router-dom";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import "./Header.css";
import DropDown from "../profileMenu/DropDown";
import logo from "../../assets/logo.svg";

function Header() {
  const location = useLocation();
  const activeIndicatorRef = useRef(null);
  const navContainerRef = useRef(null);

  const updateIndicator = useCallback(() => {
    const nav = navContainerRef.current;
    const indicator = activeIndicatorRef.current;
    if (!nav || !indicator) return;

    const activeLink = nav.querySelector(".active");
    if (!activeLink) {
      indicator.style.opacity = "0";
      return;
    }

    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    indicator.style.left = `${linkRect.left - navRect.left}px`;
    indicator.style.width = `${linkRect.width}px`;
    indicator.style.opacity = "1";
  }, []);

  useLayoutEffect(() => {
    updateIndicator();
  }, [location, updateIndicator]);

  useEffect(() => {
    const nav = navContainerRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(updateIndicator);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [updateIndicator]);

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/categories" className="logo-title-link">
          <div className="logo-title">
            <img src={logo} alt="Logo" className="logo" />
            <h1 className="title">Meu Saldo</h1>
          </div>
        </Link>

        <div className="nav-container">
          <nav className="nav-buttons" ref={navContainerRef}>
            <NavLink to="/categories" className="nav-link">
              Categorias
            </NavLink>
            <NavLink to="/transactions" className="nav-link">
              Transações
            </NavLink>
            <div className="active-indicator" ref={activeIndicatorRef}></div>
          </nav>
        </div>

        <div className="profile-container">
          <DropDown />
        </div>
      </div>
    </header>
  );
}

export default Header;
