// src/app/page.tsx
import MobileNavbar from "@/components/MobileNavbar";
import DesktopNavBar from "@/components/DesktopNavBar";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// 🚀 ADD THIS METADATA OBJECT HERE FOR SEO AND GOOGLE VERIFICATION
export const metadata = {
  title: "House Of Angels | Best Preparatory & Primary School in Jakande Estate, Lagos",
  description: "Established in 2015, House of Angels provides exceptional early childhood education and a strong moral upbringing for children in Jakande Estate, Isolo, Lagos.",
  verification: {
    google: "uF4E35Cc_vH7qiVZ-bjYWNFsfmPBMV2HtOK_5JKRlL0", // Paste the new token here
  },
};



export default function Home() {
  const whatsappLink = `https://wa.me/2348033848328?text=Hello%20House%20Of%20Angels,%20I%20got%20your%20contact%20through%20your%20website%20and%20I%20want%20to%20make%20some%20inquiries`;

  
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center pt-24">

      <MobileNavbar />
      <DesktopNavBar />

      <div className="max-w-4xl w-full px-6 py-12 md:py-20 space-y-16">
        
        {/* 1. HERO HEADER */}
        <header className="text-center py-12 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center px-4">
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider mb-4">
            Admissions Open
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-indigo-950 tracking-tight">
            House Of Angels
          </h1>
          <p className="mt-2 text-lg text-slate-600 font-medium">
            Preparatory Children School
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4">
            <Button asChild size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-100">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">Enroll Your Child Now</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50">
              <a href="#about">Learn More</a>
            </Button>
          </div>
        </header>

        {/* 2. MAIN BANNED PHOTO */}
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
          <div className="relative w-full h-64 md:h-112.5">
            <Image
              src="/images/header-photo.png"
              alt="House Of Angels Students"
              fill
              sizes="(max-width: 768px) 100vw, 896px"
              className="object-cover rounded-2xl"
              priority
            />
          </div>
        </div>

        {/* 3. CORE VALUES (VISION, MISSION, MOTTO) */}
        <section id="about" className="scroll-mt-24 bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-100 space-y-10">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Our Core Identity</h2>
          </div>
          <div className="space-y-8 divide-y divide-slate-100">
            <div className="text-center">
              <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-2">Our Vision</h3>
              <p className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto">
                To be among the leading Preparatory Schools in Nigeria, providing sound international Education in an atmosphere of strong moral upbringing.
              </p>
            </div>
            <div className="text-center pt-8">
              <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-2">Our Mission</h3>
              <p className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto">
                To engage, enrich and encourage children for a Lifetime, creating selfless leaders for Nigeria and the whole world at large.
              </p>
            </div>
            <div className="text-center pt-8">
              <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-2">Our Motto</h3>
              <p className="text-xl md:text-2xl font-extrabold italic text-indigo-600">"Excellence For Beginners"</p>
            </div>
          </div>
        </section>



        {/* 4. THE DEEP HISTORY AND STORY */}
        <section className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-100 space-y-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight border-l-4 border-indigo-600 pl-3">
              Who We Are & Our History
            </h3>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed text-justify sm:text-left">
              House of Angels is a premier co-educational day school built on global standards. Our vision is to deliver an exceptional international education, blending strict moral values with a nurturing environment for early learners.
            </p>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed text-justify sm:text-left">
              Established through the Grace of God in September 2015, the project took off with only 5 students and has witnessed tremendous growth. This expansion stems from the full confidence and support of our parents, alongside an effective management team and deep sincerity of purpose.
            </p>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed text-justify sm:text-left">
              We prepare students for self-reliance by balancing cognitive growth with co-curricular brilliance in quizzes, debates, and sporting events with other first-class institutions across Lagos State.
            </p>
          </div>
        </section>


        {/* 5. LEADERSHIP PROFILES (MOM & MD) */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">School Leadership</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <Card className="border border-slate-200/80 shadow-sm p-6 flex flex-col items-center text-center">
              <div className="relative w-36 h-36 mb-4">
                <Image src="/images/mum-photo.jpg" alt="Angela Okonkwo" fill className="rounded-full object-cover border-4 border-white shadow-sm" />
              </div>
              <CardHeader className="p-0 mb-1">
                <CardTitle className="text-lg text-slate-900">Angela Okonkwo</CardTitle>
                <CardDescription className="text-indigo-600 font-semibold text-xs">Principal & Co-Founder</CardDescription>
              </CardHeader>
              <CardContent className="p-0 text-xs text-slate-500 mt-2">
                Guiding House of Angels since inception in 2015 with extraordinary commitment to early learning foundations.
              </CardContent>
            </Card>

            <Card className="border border-slate-200/80 shadow-sm p-6 flex flex-col items-center text-center">
              <div className="relative w-36 h-36 mb-4">
                <Image src="/images/omo-photo.jpg" alt="Oma Bosah" fill className="rounded-full object-cover border-4 border-white shadow-sm" />
              </div>
              <CardHeader className="p-0 mb-1">
                <CardTitle className="text-lg text-slate-900">Oma Bosah</CardTitle>
                <CardDescription className="text-indigo-600 font-semibold text-xs">Managing Director</CardDescription>
              </CardHeader>
              <CardContent className="p-0 text-xs text-slate-500 mt-2">
                Overseeing structural growth, management efficiency, and maintaining international educational benchmarks.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 6. CALL TO ACTION & DIRECT CONTACT */}
        <section id="contact" className="scroll-mt-24 bg-indigo-950 text-white rounded-3xl p-8 md:p-12 text-center space-y-6 border border-indigo-900 shadow-xl">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Ready to Enroll Your Angel?</h2>
          <p className="text-indigo-200 max-w-md mx-auto text-sm md:text-base">
            Have questions about fees, uniform pickup, or admissions rules? Click below to reach our registration desk instantly.
          </p>
          <div className="pt-2">
            <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 shadow-lg shadow-emerald-950/50">
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">💬 Message via WhatsApp</a>
            </Button>
          </div>
          <div className="text-xs text-indigo-300 space-y-1 font-medium">
            <p>📍 10 Albert Okolo street, Jakande Estate, Lagos, Nigeria</p>
            <p>📞 Phone: +234 803 384 8328</p>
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
