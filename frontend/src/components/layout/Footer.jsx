
import {
  Globe,
  Camera,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  ArrowUp,
} from "lucide-react";

import { Link } from "react-router-dom";
import Container from "../ui/Container";

function Footer() {
  return (
    <footer className="bg-[#0b1018] text-gray-300">
      <Container>
        <div className="grid grid-cols-1 gap-9 py-10 sm:grid-cols-2 sm:gap-10 sm:py-14 lg:grid-cols-4 lg:gap-12 lg:py-16">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-block">
              <span className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                JAY <span className="text-accent">TRADERS</span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400">
              Your trusted shopping destination for quality products,
              everyday value, and a convenient shopping experience.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 transition hover:border-accent hover:bg-accent hover:text-white"
              >
                <Globe size={17} />
              </a>

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 transition hover:border-accent hover:bg-accent hover:text-white"
              >
                <Camera size={17} />
              </a>

              <a
                href="https://www.twitter.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 transition hover:border-accent hover:bg-accent hover:text-white"
              >
                <MessageCircle size={17} />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-bold text-white">
              Quick Links
            </h3>

            <ul className="mt-4 space-y-3 text-sm text-gray-400 sm:mt-6 sm:space-y-4">
              <li>
                <Link to="/" className="transition hover:text-accent">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="transition hover:text-accent">
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-accent">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="transition hover:text-accent">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h3 className="text-sm font-bold text-white">
              Customer Service
            </h3>

            <ul className="mt-4 space-y-3 text-sm text-gray-400 sm:mt-6 sm:space-y-4">
              <li>
                <Link to="/account" className="transition hover:text-accent">
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  to="/account/orders"
                  className="transition hover:text-accent"
                >
                  My Orders
                </Link>
              </li>
              <li>
                <Link
                  to="/account/addresses"
                  className="transition hover:text-accent"
                >
                  Saved Addresses
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-accent">
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold text-white">
              Get in Touch
            </h3>

            <ul className="mt-4 space-y-4 text-sm text-gray-400 sm:mt-6 sm:space-y-5">
              <li className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-accent"
                />
                <span>
                  Contact us for store location and assistance.
                </span>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-accent" />
                <span>Customer Support</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-accent" />
                <span>Send an Enquiry</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-gray-500">
            © {new Date().getFullYear()} JAY TRADERS. All rights reserved.
          </p>

          <a
            href="#top"
            className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-gray-400 transition hover:text-accent"
          >
            Back to top
            <ArrowUp size={15} />
          </a>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
