

import {
  Globe,
  Camera,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  ArrowUp,
} from "lucide-react";

import Container from "../ui/Container";

function Footer() {
  return (
    <footer className="bg-[#0b1018] text-gray-300">
      <Container>
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <a href="/" className="inline-block">
              <span className="text-2xl font-extrabold tracking-tight text-white">
                JAY <span className="text-accent">TRADERS</span>
              </span>
            </a>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Your trusted shopping destination for quality products,
              everyday value, and a convenient shopping experience.
            </p>

       </div>     
<div className="mt-6 flex gap-3">
  <a
    href="https://www.facebook.com/"
    target="_blank"
    rel="noreferrer"
    aria-label="Facebook"
    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 transition hover:border-accent hover:bg-accent hover:text-white"
  >
    <Globe size={17} />
  </a>

  <a
    href="https://www.instagram.com/"
    target="_blank"
    rel="noreferrer"
    aria-label="Instagram"
    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 transition hover:border-accent hover:bg-accent hover:text-white"
  >
    <Camera size={17} />
  </a>

  <a
    href="https://www.twitter.com/"
    target="_blank"
    rel="noreferrer"
    aria-label="Twitter"
    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 transition hover:border-accent hover:bg-accent hover:text-white"
  >
    <MessageCircle size={17} />
  </a>
</div>


          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white">Quick Links</h3>

            <ul className="mt-6 space-y-4 text-sm text-gray-400">
              <li><a href="/" className="transition hover:text-accent">Home</a></li>
              <li><a href="/shop" className="transition hover:text-accent">Shop</a></li>
              <li><a href="/categories" className="transition hover:text-accent">Categories</a></li>
              <li><a href="/about" className="transition hover:text-accent">About Us</a></li>
              <li><a href="/contact" className="transition hover:text-accent">Contact Us</a></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-sm font-bold text-white">Customer Service</h3>

            <ul className="mt-6 space-y-4 text-sm text-gray-400">
              <li><a href="/account" className="transition hover:text-accent">My Account</a></li>
              <li><a href="/orders" className="transition hover:text-accent">My Orders</a></li>
              <li><a href="/cart" className="transition hover:text-accent">Shopping Cart</a></li>
              <li><a href="/wishlist" className="transition hover:text-accent">Wishlist</a></li>
              <li><a href="/privacy" className="transition hover:text-accent">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold text-white">Get in Touch</h3>

            <ul className="mt-6 space-y-5 text-sm text-gray-400">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-accent" />
                <span>Contact us for store location and assistance.</span>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-accent" />
                <a href="/contact" className="transition hover:text-accent">
                  Contact Support
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-accent" />
                <a href="/contact" className="transition hover:text-accent">
                  Send an Enquiry
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-white/10 py-6 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} JAY TRADERS. All rights reserved.
          </p>

          <a
            href="#top"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 transition hover:text-accent"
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
