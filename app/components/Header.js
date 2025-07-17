'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import logo from '../assets/logo.jpg';
import './Header.css';

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <header className="header">
      <nav className="navbar">
        <div className="navbar-left">
          <Link href="/" className="navbar-brand">
            <Image src={logo} alt="Logo" className="logo" priority />
          </Link>
        </div>

        <ul className={`navbar-nav ${menuOpen ? 'open' : ''}`}>
          <li><Link href="http://www.medsupervision.in/">Home</Link></li>
          <li><Link href="http://www.medsupervision.in/about-us">About Us</Link></li>
          <li><Link href="http://www.medsupervision.in/loginExpert">Expert</Link></li>
          <li><Link href="http://www.medsupervision.in/login">Patient</Link></li>
          <li><Link href="http://www.medsupervision.in/health-care">Blogs</Link></li>
          <li className="login-mobile"><Link href="http://www.medsupervision.in/login" className="login-btn">LOGIN / SIGNUP</Link></li>
        </ul>

        <div className="navbar-right">
          <Link href="http://www.medsupervision.in/login" className="login-btn">LOGIN / SIGNUP</Link>
        </div>

        <div className={`hamburger ${menuOpen ? 'active' : ''}`} onClick={toggleMenu}>
          <span className="bar" />
          <span className="bar" />
          <span className="bar" />
        </div>
      </nav>
    </header>
  );
};

export default Header;
