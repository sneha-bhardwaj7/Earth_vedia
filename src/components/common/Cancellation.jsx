import React from "react";

export default function Cancellation() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 sm:py-16 bg-white">
      <section className="w-full max-w-3xl text-gray-800">
        <h1 className="text-3xl sm:text-4xl font-bold text-orange-600 mb-6 border-b-2 border-orange-300 pb-2">
          Cancellation Policy
        </h1>

        <p className="mb-6 leading-relaxed text-base sm:text-lg">
          At <span className="font-semibold text-orange-700">Venkyaa Ecommerce</span>, we understand that sometimes plans change and you may need to cancel your order. We're here to make the process clear, quick, and convenient for our valued customers.
        </p>

        <h2 className="text-xl sm:text-2xl font-semibold text-orange-600 mb-3">
          1. Order Cancellation Timing
        </h2>
        <p className="mb-6 leading-relaxed text-base sm:text-lg">
          You can cancel your order within <span className="font-semibold">12 hours</span> of placing it, provided that it hasn’t already been processed or shipped.
        </p>

        <h2 className="text-xl sm:text-2xl font-semibold text-orange-600 mb-3">
          2. How to Cancel
        </h2>
        <p className="mb-6 leading-relaxed text-base sm:text-lg">
          To cancel an order, please contact our support team via <span className="font-semibold text-orange-700">WhatsApp</span> or email at{" "}
          <a
            href="mailto:support@venkyaa.in"
            className="text-orange-600 underline hover:text-orange-700"
          >
            support@venkyaa.in
          </a>{" "}
          with your order number and details.
        </p>

        <h2 className="text-xl sm:text-2xl font-semibold text-orange-600 mb-3">
          3. Refunds on Cancellation
        </h2>
        <p className="mb-6 leading-relaxed text-base sm:text-lg">
          If your order is eligible for cancellation, we’ll process your refund within{" "}
          <span className="font-semibold">3-5 business days</span> using the original payment method.
        </p>

        <h2 className="text-xl sm:text-2xl font-semibold text-orange-600 mb-3">
          4. Orders Not Eligible for Cancellation
        </h2>
        <p className="mb-6 leading-relaxed text-base sm:text-lg">
          Orders that have already been dispatched or specially packed cannot be canceled. For such cases, please refer to our <span className="font-semibold text-orange-700">Returns & Refund Policy</span>.
        </p>

        <p className="mt-8 leading-relaxed text-base sm:text-lg">
          At <span className="font-semibold text-orange-700">Venkyaa Ecommerce</span>, our goal is to ensure a seamless and satisfying shopping experience for all our customers. If you have any questions, we're always here to help.
        </p>

        <p className="mt-4 font-medium text-gray-700 text-base sm:text-lg">
          Thank you for choosing Venkyaa Ecommerce – where every bite brings you closer to home-made goodness!
        </p>
      </section>
    </main>
  );
}
