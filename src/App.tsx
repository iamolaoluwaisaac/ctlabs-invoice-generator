import { Routes, Route } from "react-router-dom";
import Header from "@/components/common/Header";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import InvoicePage from "@/pages/InvoicePage";

function App() {
  return (
    <div id="top" className="min-h-screen bg-white">
      <Header />

      <Routes>
        <Route
          path="/"
          element={
            <main>
              <Hero />
              <HowItWorks />
            </main>
          }
        />

        <Route path="/create-invoice" element={<InvoicePage />} />
      </Routes>
    </div>
  );
}

export default App;
