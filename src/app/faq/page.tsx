// src/app/faq/page.tsx
import MobileNavbar from "@/components/MobileNavbar";
import DesktopNavBar from "@/components/DesktopNavBar";
import { Button } from "@/components/ui/button";

interface FAQItem {
  question: string;
  answer: React.ReactNode;
}

export default function FAQPage() {
  // Keeping your exact custom pre-filled WhatsApp link
  const whatsappLink = `https://wa.me/2348033848328?text=Hello%20House%20Of%20Angels,%20I%20got%20your%20contact%20through%20your%20website%20and%20I%20want%20to%20make%20some%20inquiries`;

  const faqData: FAQItem[] = [
    {
      question: "How do I register my child at House Of Angels in Jakande Estate, Lagos?",
      answer: "Admissions are currently open for early learners! Registration is straightforward: you can begin the process by reaching out to our administration desk via WhatsApp to secure an enrollment form, followed by a brief physical assessment/interview at the school."
    },
    {
      question: "What are the school fees and tuition structure for the current academic year?",
      answer: (
        <span>
          To provide you with the most accurate breakdown based on your child's specific grade level, optional school bus routing, and extracurricular setups, we share our fee structure directly with parents. Please{" "}
          <a 
            href={whatsappLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-indigo-600 underline font-semibold hover:text-indigo-700"
          >
            chat with our Admissions Team on WhatsApp
          </a>{" "}
          and we will instantly forward the current term's fee schedule.
        </span>
      )
    },
    {
      question: "What age groups do you accept into your preparatory school?",
      answer: "We cater to early childhood development and primary-age pupils. We accept children into our crèche and toddler programs starting from age 1, up through our nursery and primary school levels designed to build strong moral and educational foundations."
    },
    {
      question: "Where is House Of Angels located and do you provide school bus services?",
      answer: "Our campus is located at 10 Albert Okolo street, Jakande Estate, Isolo, Lagos. Yes, we provide safe and secure school bus pick-up and drop-off services for pupils residing within the estate and surrounding neighborhoods."
    }
  ];

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center pt-24">
      {/* Retaining layout continuity with your custom navigation elements */}
      <MobileNavbar />
      <DesktopNavBar />

      <div className="max-w-4xl w-full px-6 py-12 md:py-20 space-y-12">
        
        {/* HEADER BLOCK */}
        <header className="text-center py-12 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center px-4">
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider mb-4">
            Help & Information
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-indigo-950 tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-base text-slate-600 max-w-md mx-auto">
            Find quick answers about admissions, fees, and daily life at House Of Angels.
          </p>
        </header>

        {/* QUESTIONS BLOCK */}
        <section className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-100 space-y-10">
          <div className="space-y-8 divide-y divide-slate-100">
            {faqData.map((item, index) => (
              <div key={index} className={index === 0 ? "pt-0" : "pt-8"}>
                {/* H2 tag helps search bots index these questions flawlessly */}
                <h2 className="text-lg font-bold text-indigo-950 tracking-tight mb-3">
                  {item.question}
                </h2>
                <p className="text-slate-600 text-base leading-relaxed text-justify sm:text-left">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CATCH-ALL CTA BLOCK (Using your exact emerald styling) */}
        <section className="bg-indigo-950 text-white rounded-3xl p-8 md:p-12 text-center space-y-6 border border-indigo-900 shadow-xl">
          <h2 className="text-2xl font-extrabold tracking-tight">Have an Unlisted Question?</h2>
          <p className="text-indigo-200 max-w-md mx-auto text-sm md:text-base">
            Our registration desk is online right now. Let's chat directly on WhatsApp to clear up any extra inquiries you might have.
          </p>
          <div className="pt-2">
            <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 shadow-lg shadow-emerald-950/50">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">💬 Chat Instantly on WhatsApp</a>
            </Button>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-4 text-center text-xs text-slate-400 border-t border-slate-200">
          <p>&copy; {new Date().getFullYear()} House Of Angels. All rights reserved.</p>
          <p className="text-black mt-1 font-mono text-[10px]">Built By Phocus Technologies</p>
        </footer>

      </div>
    </main>
  );
}