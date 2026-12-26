
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";

function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-brand text-white">
      <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-accent/10 blur-3xl sm:h-96 sm:w-96" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-72 w-72 rounded-full bg-white/5 blur-3xl sm:h-96 sm:w-96" />

      <div className="container-width relative grid items-center gap-12 py-14 sm:py-16 lg:min-h-[560px] lg:grid-cols-2 lg:gap-10 lg:py-20">
        {/* Hero content */}
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.25em] text-accent sm:mb-5 sm:text-xs sm:tracking-[0.3em]">
            Welcome to JAY TRADERS
          </p>

          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Discover Quality.
            <span className="mt-2 block text-accent">
              Shop with Confidence.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300 sm:mt-6 sm:text-lg sm:leading-8">
            Explore a carefully selected range of products, great value,
            and a shopping experience built around quality and trust.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
            <Button
              variant="accent"
              size="lg"
              onClick={() => navigate("/shop")}
            >
              <ShoppingBag size={18} />
              Shop Now
            </Button>

            <Button
              variant="secondary"
              size="lg"
              className="border-white bg-transparent text-white hover:bg-white hover:text-brand"
              onClick={() => navigate("/shop")}
            >
              Explore Categories
              <ArrowRight size={18} />
            </Button>
          </div>

          <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:mt-12 sm:gap-6 sm:pt-7">
            <div>
              <p className="text-lg font-bold text-white sm:text-2xl">
                Quality
              </p>
              <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
                Products
              </p>
            </div>

            <div>
              <p className="text-lg font-bold text-white sm:text-2xl">
                Value
              </p>
              <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
                For Money
              </p>
            </div>

            <div>
              <p className="text-lg font-bold text-white sm:text-2xl">
                Trust
              </p>
              <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
                Every Purchase
              </p>
            </div>
          </div>
        </div>

        {/* Hero visual */}
        <div className="relative mx-auto flex w-full max-w-md items-center justify-center px-3 sm:px-5 lg:max-w-lg">
          <div className="absolute h-[75%] w-[75%] rounded-full border border-accent/30" />
          <div className="absolute h-[62%] w-[62%] rounded-full border border-white/10" />

          <div className="relative flex aspect-square w-full max-w-[430px] items-center justify-center rounded-full bg-gradient-to-br from-[#343b47] to-[#171d27] shadow-2xl">
            <div className="px-4 text-center">
              <ShoppingBag
                size={72}
                strokeWidth={1}
                className="mx-auto text-accent sm:h-[110px] sm:w-[110px]"
              />

              <p className="mt-5 text-lg font-bold tracking-[0.12em] sm:mt-7 sm:text-2xl sm:tracking-[0.18em]">
                JAY TRADERS
              </p>

              <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-gray-400 sm:text-xs sm:tracking-[0.3em]">
                Quality • Value • Trust
              </p>
            </div>

            <div className="absolute -right-1 top-8 rounded-lg border border-white/10 bg-white/10 px-2.5 py-2 backdrop-blur-md sm:-right-2 sm:top-12 sm:rounded-xl sm:px-4 sm:py-3">
              <p className="text-[10px] font-semibold text-accent sm:text-xs">
                Premium
              </p>
              <p className="text-xs font-bold text-white sm:text-sm">
                Selection
              </p>
            </div>

            <div className="absolute -bottom-1 left-0 rounded-lg border border-white/10 bg-white/10 px-2.5 py-2 backdrop-blur-md sm:-bottom-2 sm:rounded-xl sm:px-4 sm:py-3">
              <p className="text-[10px] text-gray-300 sm:text-xs">
                Shopping made
              </p>
              <p className="text-xs font-bold text-white sm:text-sm">
                Simple & Easy
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
