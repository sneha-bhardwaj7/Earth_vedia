import React from "react";

export default function ShippingPolicyPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 bg-white">
      <section className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold text-orange-600 mb-6 border-b-2 border-orange-300 pb-2">
          Shipping Policy
        </h1>

        <p className="mb-6 text-gray-800 leading-relaxed">
          This Shipping Policy outlines the terms and timelines associated with the delivery of products ordered from{" "}
          <span className="font-semibold text-orange-700">Venkyaa Ecommerce</span>, operated by{" "}
          <span className="font-semibold">Swarajya Digital</span>. We are committed to delivering your orders in a timely and safe manner.
        </p>

        {[
          {
            title: "1. Order Processing",
            content:
              "Orders are processed within 1–2 business days, excluding Sundays and public holidays. Once processed, you will receive a confirmation email with shipping and tracking details.",
          },
          {
            title: "2. Delivery Timelines",
            content: (
              <ul className="list-disc list-inside space-y-2 text-gray-800">
                <li><strong>Metro Cities:</strong> 3–5 business days</li>
                <li><strong>Tier 2 & 3 Cities:</strong> 5–7 business days</li>
                <li><strong>Remote/Rural Areas:</strong> 7–10 business days</li>
              </ul>
            ),
          },
          {
            title: "3. Shipping Charges",
            content:
              "Shipping is free for all prepaid orders above ₹499. For orders below this value or on Cash on Delivery (if available), a nominal delivery charge will be displayed at checkout.",
          },
          {
            title: "4. Tracking Your Order",
            content:
              "Once dispatched, a tracking ID and link will be shared via SMS or email. You can track your shipment status through the courier partner’s website.",
          },
          {
            title: "5. Delivery Attempts",
            content:
              "Our delivery partners usually attempt delivery up to 2–3 times. If undelivered after multiple attempts, the order may be returned to us and subject to additional shipping charges for re-dispatch.",
          },
          {
            title: "6. Delays & Force Majeure",
            content:
              "While we strive for timely delivery, delays may occur due to weather, strikes, high demand, or other unforeseen reasons. We appreciate your patience in such cases.",
          },
          {
            title: "7. Contact for Shipping Support",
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
