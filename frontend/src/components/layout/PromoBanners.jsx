
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Container from "../ui/Container";

function PromoBanners() {
  return (
    <section className="section-spacing bg-white">
      <Container>
        <div className="grid min-w-0 gap-4 lg:grid-cols-2 lg:gap-5">
          {/* Fashion banner */}
          <div className="group relative flex min-h-[260px] items-center overflow-hidden rounded-card bg-[#202833] p-5 sm:min-h-[300px] sm:p-8 lg:p-10">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&auto=format&fit=crop&q=85"
              alt="Fashion collection"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-700 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-brand/95 via-brand/70 to-brand/20" />

            <div className="relative z-10 max-w-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent sm:text-xs sm:tracking-[0.25em]">
                Discover Your Style
              </p>

              <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:mt-4 sm:text-3xl lg:text-4xl">
                Refresh Your Everyday Look
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-200 sm:mt-4">
                Explore fashion and lifestyle essentials selected for you.
              </p>

              <Link
                to="/shop"
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-white transition hover:text-accent sm:mt-7"
              >
                Explore Products
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>

          {/* Home banner */}
          <div className="group relative flex min-h-[260px] items-center overflow-hidden rounded-card bg-[#34302b] p-5 sm:min-h-[300px] sm:p-8 lg:p-10">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&auto=format&fit=crop&q=85"
              alt="Modern home interior"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-700 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#25221e]/95 via-[#25221e]/70 to-transparent" />

            <div className="relative z-10 max-w-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent sm:text-xs sm:tracking-[0.25em]">
                Make It Yours
              </p>

              <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:mt-4 sm:text-3xl lg:text-4xl">
                Bring Comfort Into Your Home
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-200 sm:mt-4">
                Find thoughtful additions for your everyday living spaces.
              </p>

              <Link
                to="/shop"
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-white transition hover:text-accent sm:mt-7"
              >
                Explore Products
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default PromoBanners;
