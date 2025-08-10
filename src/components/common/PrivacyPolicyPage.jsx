import React from "react";

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen flex justify-center px-4 py-16 bg-white">
      <section className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold text-orange-600 mb-6 border-b-2 border-orange-300 pb-2">
          Privacy Policy
        </h1>

        <p className="mb-6 text-gray-800 leading-relaxed">
          This Privacy Policy outlines how{" "}
          <span className="font-semibold text-orange-700">Swarajya Venture</span>{" "}
          and its payment partner Razorpay collect, use, disclose, and protect your personal information when you use our services.
        </p>

        {[
          {
            title: "1. Information We Collect",
            content: [
              "• Personal details such as name, phone number, email address, and delivery address.",
              "• Transaction-related information including order data, Razorpay order/payment IDs, and KYC documents if required.",
              "• Usage data including browser type, IP address, location, and pages accessed.",
            ],
          },
          {
            title: "2. How We Use Your Information",
            content: [
              "• To fulfill your orders and process secure payments via Razorpay.",
              "• To communicate updates, offers, or respond to support requests.",
              "• To detect and prevent fraud, enforce our Terms, and improve overall experience.",
            ],
          },
          {
            title: "3. Sharing of Information",
            content: [
              "• Your data is never sold or rented. It may be shared with trusted third parties like payment processors, banks, logistics partners, or regulators when legally required.",
              "• Razorpay may share payment details with merchants only when authorized by the user.",
            ],
          },
          {
            title: "4. Data Security",
            content: [
              "• We follow industry-standard security protocols including SSL encryption and restricted access to data.",
              "• While we aim for maximum protection, internet-based transmissions are not entirely secure.",
            ],
          },
          {
            title: "5. Cookies",
            content: [
              "• Our platform and Razorpay may use cookies to enhance your browsing experience and for analytics.",
              "• You may control or disable cookies via your browser settings.",
            ],
          },
          {
            title: "6. Your Rights",
            content: [
              "• You can request to review, modify, or delete your stored data at any time by contacting us.",
              "• You may also request account deactivation or data erasure.",
            ],
          },
          {
            title: "7. Policy Updates",
            content: [
              "• This policy may be updated without prior notice. Continued use of our services implies acceptance of the latest version.",
              "• Please review this page periodically for changes.",
            ],
          },
          {
            title: "8. Contact & Grievance Officer",
            content: [
              "For concerns or feedback regarding this policy, please reach out to us or our payment partner:",
              "👤 Swarajya Venture – HARSHAL DHANRAJ SABLE",
              "📧 Email: info@vyankyaafoods.com",
              "📞 Phone: +91 9172756262",
              "🌐 Website: https://www.swarajyaventure.com",
              "",
              "Razorpay Grievance Officer: Mr. SHASHANK KARINCHETI",
              "📍 Address: Razorpay Software Pvt. Ltd., No. 22, SJR Cyber, Adugodi, Bangalore - 560030",
              "📧 Email: dpo@razorpay.com",
              "🔗 Grievance Portal: https://razorpay.com/grievances/",
            ],
          },
          {
            title: "9. Governing Law & Jurisdiction",
            content: [
              "• This policy is governed by Indian law.",
              "• Any disputes shall be subject to the jurisdiction of courts in Bengaluru, India.",
            ],
          },
        ].map((section, idx) => (
          <div key={idx} className="mb-8">
            <h2 className="text-2xl font-semibold text-orange-600 mb-3">
              {section.title}
            </h2>
            <div className="text-gray-800 leading-relaxed space-y-2">
              {section.content.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
