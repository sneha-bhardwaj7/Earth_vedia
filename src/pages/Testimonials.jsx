import React from "react";
import quoteIcon from "../assets/quote-icon.png";
import quoteIcon2 from "../assets/quote-icon2.png";
import starIcon from "../assets/star.png";
import speechBubble from "../assets/speech-bubble.png";

const Testimonials = () => {
  const testimonials = [
    { text: "Amazing service, highly recommend!", stars: 5 },
    { text: "Very professional and quick support.", stars: 4 },
    { text: "Great experience from start to finish.", stars: 5 },
    { text: "Outstanding team and attention to detail.", stars: 5 },
  ];

  return (
    <section className="py-12 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-2">TESTIMONIALS</h2>
        <p className="text-center text-gray-600 mb-12">
          GREAT WORD FROM OUR CLIENTS
        </p>

        {/* Scrolling container */}
        <div className="relative overflow-hidden w-full">
          <div className="flex w-max testimonial-scroll space-x-8">
            {[0, 1].map((_, index) =>
              testimonials.map((testimonial, i) => (
                <div
                  key={`${index}-${i}`}
                  className="relative flex justify-center items-center w-[350px]"
                >
                  {/* Top-left quote */}
                  <div className="absolute z-20 -top-0 -left-0 w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#A4D9A4] flex items-center justify-center shadow-md overflow-hidden">
                    <img
                      src={quoteIcon}
                      alt="quote"
                      className="w-6 h-6 md:w-7 md:h-7 object-contain"
                    />
                  </div>

                  {/* Card */}
                  <div
                    className="relative h-60 px-10 pt-8 pb-8 z-10 flex flex-col items-center justify-center bg-contain bg-no-repeat bg-center"
                    style={{
                      backgroundImage: `url(${speechBubble})`,
                      backgroundSize: "100% 100%",
                    }}
                  >
                    {/* Stars */}
                    <div className="flex mb-3 rotate-[3deg]">
                      {[...Array(testimonial.stars)].map((_, idx) => (
                        <img
                          key={idx}
                          src={starIcon}
                          alt="Star"
                          className="w-5 h-5 md:w-6 md:h-6 mx-0.5"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-gray-800 text-center">
                      "{testimonial.text}"
                    </p>
                  </div>

                  {/* Bottom-right quote */}
                  <div className="absolute z-20 -bottom-0 -right-0 w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#A4D9A4] flex items-center justify-center shadow-md overflow-hidden">
                    <img
                      src={quoteIcon2}
                      alt="quote"
                      className="w-6 h-6 md:w-7 md:h-7 object-contain"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Inline animation style */}
      <style>{`
        @keyframes scrollTestimonials {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }

        .testimonial-scroll {
          animation: scrollTestimonials 30s linear infinite;
        }
      `}</style>
    </section>
  );
};

export default Testimonials;
