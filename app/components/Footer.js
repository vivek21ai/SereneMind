'use client';
import Image from 'next/image';
import Link from 'next/link';
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import footerLogo from '../assets/logo.jpg';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-section about">
          <Image src={footerLogo} alt="Footer Logo" className="footer-logo" />
          <p>Connect with us on social media using the links below.</p>
          <div className="social-links">
            <a href="http://www.medsupervision.in/comingSoon"><FaFacebookF /></a>
            <a href="http://www.medsupervision.in/comingSoon"><FaTwitter /></a>
            <a href="http://www.medsupervision.in/comingSoon"><FaLinkedinIn /></a>
            <a href="http://www.medsupervision.in/comingSoon"><FaInstagram /></a>
          </div>
        </div>

        <div className="footer-section">
          <h4>For Patients</h4>
          <ul>
            <li><Link href="http://www.medsupervision.in/comingSoon">Search for Experts</Link></li>
            <li><Link href="http://www.medsupervision.in/login">Login</Link></li>
            <li><Link href="http://www.medsupervision.in/register">Register</Link></li>
            <li><Link href="http://www.medsupervision.in/comingSoon">Booking</Link></li>
            <li><Link href="http://www.medsupervision.in/login">Patient Dashboard</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>For Experts</h4>
          <ul>
            <li><Link href="http://www.medsupervision.in/comingSoon">Appointments</Link></li>
            <li><Link href="http://www.medsupervision.in/comingSoon">Chat</Link></li>
            <li><Link href="http://www.medsupervision.in/login">Login</Link></li>
            <li><Link href="http://www.medsupervision.in/register">Register</Link></li>
            <li><Link href="http://www.medsupervision.in/loginExpert">Expert Dashboard</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact Us</h4>
          <p><FaPhoneAlt /> +91 8368143240</p>
          <p><FaEnvelope /> medsupervision@gmail.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2020 Medsupervision. All rights reserved.</p>
        <div>
          <Link href="http://www.medsupervision.in/terms-and-conditions">Terms and Conditions</Link> | 
          <Link href="http://www.medsupervision.in/privacy-policy"> Policy</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
