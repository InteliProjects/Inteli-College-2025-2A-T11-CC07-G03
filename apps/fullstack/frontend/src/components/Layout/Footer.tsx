/**
 * Rodapé do site com informações institucionais e links.
 *
 * @public
 */
export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Logo */}
        <div className="footer-section">
          <div className="footer-logo">PulseStage</div>
        </div>

        {/* Learn More */}
        <div className="footer-section">
          <h3>Learn More</h3>
          <ul>
            <li>
              <a href="#about">About Us</a>
            </li>
            <li>
              <a href="#faq">FAQ</a>
            </li>
            <li>
              <a href="#privacy">Privacy Policy</a>
            </li>
            <li>
              <a href="#terms">Terms & Conditions</a>
            </li>
          </ul>
        </div>

        {/* Tickets & Booking */}
        <div className="footer-section">
          <h3>Tickets & Booking</h3>
          <ul>
            <li>
              <a href="#concerts">Concerts</a>
            </li>
            <li>
              <a href="#sports">Sports Events</a>
            </li>
            <li>
              <a href="#theater">Theater & Shows</a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-section">
          <h3>Contact Us</h3>
          <div className="contact-info">
            <p>Email: <span>support@pulsetage.com</span></p>
            <p>Phone: <span>+55 11 1234-5678</span></p>
            <p>Address: <span>Av. Paulista, 1000 - São Paulo, SP</span></p>
          </div>
        </div>

        {/* Social Media */}
        <div className="footer-section">
          <h3>Follow Us</h3>
          <div className="social-links">
            <a href="#facebook" aria-label="Facebook">
              {/* ícone */}
            </a>
            <a href="#instagram" aria-label="Instagram">
              {/* ícone */}
            </a>
            <a href="#twitter" aria-label="Twitter">
              {/* ícone */}
            </a>
            <a href="#youtube" aria-label="YouTube">
              {/* ícone */}
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2025 PulseStage | All Rights Reserved</p>
      </div>
    </footer>
  )
}
