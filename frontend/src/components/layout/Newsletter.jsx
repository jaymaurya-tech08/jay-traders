
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import Container from "../ui/Container";

function Newsletter() {
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubscribed(true);
  }

  return (
    <section className="bg-brand py-16">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Mail size={25} />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-accent">
            Stay Connected
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Get Updates from JAY TRADERS
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-300">
            Be the first to hear about new arrivals, special offers, and
            updates from our store.
          </p>

          {subscribed ? (
            <p className="mt-8 rounded-button bg-white/10 px-5 py-4 text-sm font-semibold text-white">
              Thank you for your interest! Newsletter registration will be
              connected to our backend soon.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                placeholder="Enter your email address"
                aria-label="Email address"
                className="min-h-12 flex-1 rounded-button border border-white/20 bg-white px-5 text-sm text-brand outline-none placeholder:text-gray-400 focus:border-accent"
              />

              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-button bg-accent px-6 text-sm font-bold text-white transition hover:bg-accent-hover"
              >
                Subscribe
                <ArrowRight size={17} />
              </button>
            </form>
          )}

          <p className="mt-4 text-xs text-gray-400">
            No spam. Just useful updates from our store.
          </p>
        </div>
      </Container>
    </section>
  );
}

export default Newsletter;
