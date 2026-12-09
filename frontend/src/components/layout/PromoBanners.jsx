
import { ArrowUpRight } from "lucide-react";
import Container from "../ui/Container";

function PromoBanners() {
  return (
    <section className="section-spacing bg-white">
      <Container>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="group relative min-h-[280px] overflow-hidden rounded-card bg-[#202833] p-8 sm:p-10">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&auto=format&fit=crop&q=85"
              alt="Fashion collection"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-700 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-brand/90 to-brand/20" />

            <div className="relative z-10 max-w-sm">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
                Discover Your Style
              </p>

              <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
                Refresh Your Everyday Look
              </h2>

              <p className="mt-4 text-sm leading-6 text-gray-200">
                Explore fashion and lifestyle essentials selected for you.
              </p>

              <a
                href="/categories/fashion"
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-accent"
              >
                Explore Fashion
                <ArrowUpRight size={17} />
              </a>
            </div>
          </div>

          <div className="group relative min-h-[280px] overflow-hidden rounded-card bg-[#34302b] p-8 sm:p-10">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&auto=format&fit=crop&q=85"
              alt="Modern home interior"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-700 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#25221e]/95 to-transparent" />

            <div className="relative z-10 max-w-sm">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
                Make It Yours
              </p>

              <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
                Bring Comfort Into Your Home
              </h2>

              <p className="mt-4 text-sm leading-6 text-gray-200">
                Find thoughtful additions for your everyday living spaces.
              </p>

              <a
                href="/categories/home-living"
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-accent"
              >
                Explore Home Living
                <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default PromoBanners;
