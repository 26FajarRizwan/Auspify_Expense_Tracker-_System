import Header from "./components/Header";
import Hero from "./components/Hero";
import Abilities from "./components/Abilities";
import PreviewPanels from "./components/PreviewPanels";
import HowItWorks from "./components/HowItWorks";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-finledge-bg">
      <Header />
      <Hero />
      <Abilities />
      <PreviewPanels />
      <HowItWorks />
      <Footer />
    </main>
  );
}
