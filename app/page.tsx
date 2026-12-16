import { Navbar } from "@/components/sections/navbar";
import { ScrollProgress } from "@/components/scroll-progress";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Team } from "@/components/sections/team";
import { Testimonials } from "@/components/sections/testimonials";
import { PointsTestUpdate } from "@/components/sections/points-test-update";
import { InstagramFeed } from "@/components/sections/instagram-feed";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Team />
        <Testimonials />
        <PointsTestUpdate />
        <InstagramFeed />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
