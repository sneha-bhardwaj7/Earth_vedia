import React, { useState } from "react";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactUs() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Thank you for contacting Venkyaa Ecommerce. We’ll get back to you shortly!");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <main className="min-h-screen px-4 py-16 bg-gradient-to-b from-orange-50 to-white">
      <section className="max-w-6xl mx-auto bg-white shadow-lg rounded-2xl p-8 sm:p-12">
        <h1 className="text-4xl sm:text-5xl font-bold text-orange-600 mb-10 text-center">
          Get in Touch
        </h1>

        <div className="grid md:grid-cols-2 gap-12">

          {/* Contact Info Section */}
          <div className="space-y-8 text-gray-700 text-base sm:text-lg">
            <p>
              Have a question, concern, or suggestion? We’d love to hear from you! Reach out to us via the details below or fill out the contact form.
            </p>

            <div className="flex items-start space-x-4">
              <MapPin className="w-6 h-6 text-orange-500 mt-1" />
              <div>
                <h2 className="text-lg font-semibold text-orange-600 mb-1">Address</h2>
                <p>Venkyaa Ecommerce</p>
                <p>Nagpur, Maharashtra, India</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Mail className="w-6 h-6 text-orange-500 mt-1" />
              <div>
                <h2 className="text-lg font-semibold text-orange-600 mb-1">Email</h2>
                <a href="mailto:support@venkyaa.in" className="text-orange-700 hover:underline">
                  support@venkyaa.in
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Phone className="w-6 h-6 text-orange-500 mt-1" />
              <div>
                <h2 className="text-lg font-semibold text-orange-600 mb-1">Phone</h2>
                <a href="tel:+919130111989" className="text-orange-700 hover:underline">
                  +91 9130111989
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {[
              { label: "Full Name", type: "text", name: "name" },
              { label: "Email", type: "email", name: "email" },
              { label: "Subject", type: "text", name: "subject" },
            ].map((field) => (
              <div key={field.name}>
                <label className="block mb-2 font-medium text-gray-800">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-orange-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
                />
              </div>
            ))}

            <div>
              <label className="block mb-2 font-medium text-gray-800">Message</label>
              <textarea
                name="message"
                rows="5"
                value={form.message}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-orange-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 transition resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg shadow-md transition duration-300"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
