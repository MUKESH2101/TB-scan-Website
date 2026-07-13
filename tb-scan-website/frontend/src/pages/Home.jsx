import Hero from "../components/Hero.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import ModelArchitecture from "../components/ModelArchitecture.jsx";
import PerformanceStats from "../components/PerformanceStats.jsx";

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <ModelArchitecture />
      <PerformanceStats />
    </>
  );
}
