
import { ArrowRight, ShoppingBag } from "lucide-react";
import Button from "../ui/Button";

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-brand text-white">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

      <div className="container-width relative grid min-h-[560px] items-center gap-12 py-20 lg:grid-cols-2">
        {/* Hero Content */}
        <div className="max-w-xl">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-accent">
            Welcome to JAY TRADERS
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Discover Quality.
            <span className="mt-2 block text-accent">
              Shop with Confidence.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-gray-300 sm:text-lg">
            Explore a carefully selected range of products, great value,
            and a shopping experience built around quality and trust.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Button
              variant="accent"
              size="lg"
              onClick={() => window.location.assign("/shop")}
            >
              <ShoppingBag size={18} />
              Shop Now
            </Button>

            <Button
              variant="secondary"
              size="lg"
              className="border-white bg-transparent text-white hover:bg-white hover:text-brand"
              onClick={() => window.location.assign("/categories")}
            >
              Explore Categories
              <ArrowRight size={18} />
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap gap-8 border-t border-white/15 pt-7">
            <div>
              <p className="text-2xl font-bold text-white">Quality</p>
              <p className="mt-1 text-xs text-gray-400">Products</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Value</p>
              <p className="mt-1 text-xs text-gray-400">For Money</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Trust</p>
              <p className="mt-1 text-xs text-gray-400">Every Purchase</p>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative mx-auto flex w-full max-w-lg items-center justify-center">
          <div className="absolute h-72 w-72 rounded-full border border-accent/30 sm:h-96 sm:w-96" />
          <div className="absolute h-60 w-60 rounded-full border border-white/10 sm:h-80 sm:w-80" />

          <div className="relative flex aspect-square w-full max-w-[430px] items-center justify-center rounded-full bg-gradient-to-br from-[#343b47] to-[#171d27] shadow-2xl">
            <div className="text-center">
              <ShoppingBag
                size={110}
                strokeWidth={1}
                className="mx-auto text-accent"
              />
              <p className="mt-7 text-2xl font-bold tracking-[0.18em]">
                JAY TRADERS
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.3em] text-gray-400">
                Quality • Value • Trust
              </p>
            </div>

            <div className="absolute -right-2 top-12 rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-xs font-semibold text-accent">Premium</p>
              <p className="text-sm font-bold text-white">Selection</p>
            </div>

            <div className="absolute -bottom-2 left-0 rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-md">
              <p className="text-xs text-gray-300">Shopping made</p>
              <p className="text-sm font-bold text-white">Simple & Easy</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
