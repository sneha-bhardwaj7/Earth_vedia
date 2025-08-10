import React from "react";

export default function TermsOfService() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 bg-white">
      <section className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold text-orange-600 mb-6 border-b-2 border-orange-300 pb-2">
          Terms and Conditions
        </h1>

        <p className="mb-6 text-gray-800 leading-relaxed">
          These Terms and Conditions govern your access to and use of services provided by{" "}
          <span className="font-semibold text-orange-700">Venkyaa Ecommerce</span>, operated by{" "}
          <span className="font-semibold">Swarajya Digital</span>, offering food products including pickles, salads, and chips.
          By accessing our platform or placing an order, you agree to these terms.
        </p>

        {[
          {
            title: "1. Services Offered",
            content:
              "Venkyaa Ecommerce allows users to browse, select, and purchase food items for delivery within supported areas.",
          },
          {
            title: "2. Product Information",
            content:
              "All product details including descriptions, images, and prices are provided to the best of our knowledge. Errors or inaccuracies may occur and we reserve the right to correct them without notice.",
          },
          {
            title: "3. Orders & Payments",
            content: (
              <ul className="list-disc list-inside space-y-2 text-gray-800">
                <li>Orders can be placed via our website by registered users.</li>
                <li>All prices are in INR and inclusive of applicable taxes, unless specified.</li>
                <li>
                  Payments are processed securely through third-party gateway{" "}
                  <strong>Razorpay</strong>. Accepted modes: UPI, Credit/Debit Cards, Net Banking.
                </li>
                <li>
                  By using Razorpay, you agree to their{" "}
                  <a
                    href="https://razorpay.com/terms/"
                    className="text-orange-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="https://razorpay.com/privacy/"
                    className="text-orange-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Privacy Policy
                  </a>.
                </li>
                <li>
                  In case of payment failure but deduction from your account, refunds (if applicable) may take up to{" "}
                  <strong>5–7 business days</strong> as per Razorpay’s settlement policies.
                </li>
              </ul>
            ),
          },
          {
            title: "4. Delivery & Timelines",
            content:
              "Delivery timelines depend on location and availability. While we strive for prompt service, delays due to weather, logistics, or high demand are possible.",
          },
          {
            title: "5. Returns, Refunds & Cancellations",
            content: (
              <ul className="list-disc list-inside space-y-2 text-gray-800">
                <li>Orders cannot be edited or cancelled once confirmed.</li>
                <li>Returns are accepted only in case of damaged, spoiled, or incorrect items received.</li>
                <li>Claims must be raised within 24 hours of delivery with photo proof via email or WhatsApp.</li>
                <li>
                  If approved, refunds will be processed back to the original payment method within 5–7 working days.
                </li>
              </ul>
            ),
          },
          {
            title: "6. User Responsibilities",
            content:
              "Users must provide accurate delivery information and maintain confidentiality of login credentials. Any misuse or fraudulent behavior may result in account suspension.",
          },
          {
            title: "7. Intellectual Property",
            content:
              "All content including logos, images, product names, and text belong to Swarajya Digital and Venkyaa Ecommerce. Copying or redistribution without permission is prohibited.",
          },
          {
            title: "8. Privacy & Data Protection",
            content:
              "We value your privacy. Payment data is not stored on our servers but securely processed via Razorpay. Personal data is handled in accordance with our Privacy Policy.",
          },
          {
            title: "9. Modifications to Terms",
            content:
              "We reserve the right to modify these Terms and Conditions. Updates will be posted on the website and your continued usage implies acceptance of changes.",
          },
          {
            title: "10. Governing Law & Jurisdiction",
            content:
              "These terms are governed by Indian law. Any disputes shall be subject to jurisdiction of courts located in Nagpur, Maharashtra.",
          },
          {
            title: "11. Contact Us",
            content: (
              <>
                <p className="mb-1">
                  📧 Email:{" "}
                  <a href="mailto:info@vyankyaafoods.com" className="text-orange-600 hover:underline">
                    info@vyankyaafoods.com
                  </a>
                </p>
                <p className="mb-1">
                  📞 Phone:{" "}
                  <a href="tel:+919130111989" className="text-orange-600 hover:underline">
                    +91 9130111989
                  </a>
                </p>
                <p className="mb-1">
                  🌐 Website:{" "}
                  <a
                    href="https://vyankyaafoods.com/"
                    className="text-orange-600 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    https://vyankyaafoods.com/
                  </a>
                </p>
              </>
            ),
          },
        ].map((section, index) => (
          <div key={index} className="mb-8">
            <h2 className="text-2xl font-semibold text-orange-600 mb-3">{section.title}</h2>
            <div className="text-gray-800 leading-relaxed">{section.content}</div>
          </div>
        ))}
      </section>
    </main>
  );
}
