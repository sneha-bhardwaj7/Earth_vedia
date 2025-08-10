import React from "react";

// Update these paths to your actual image locations
import candleImage from "../assets/candleImage.png";
import bowlWithBottlesImage from "../assets/bowlWithBottlesImage.png";

const EssentialOilBenefits = () => {
  const benefits = [
    "Relieve stress and anxiety",
    "Promote better sleep",
    "Support emotional balance",
    "Enhance meditation and relaxation",
    "Ease muscle tension and headaches",
    "Nourish skin when used properly in skincare",
  ];

  return (
    <section className="bg-[#3CB043] py-16 px-6 relative overflow-hidden">
      {/* Left Candle */}
      <img
        src={candleImage}
        alt="Left Candle"
        className="absolute left-6 top-1/2 -translate-y-1/2 w-24 h-24 md:w-32 md:h-32"
      />

      {/* Right Candle */}
      <img
        src={candleImage}
        alt="Right Candle"
        className="absolute right-6 bottom-4 w-24 h-24 md:w-32 md:h-32"
      />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">

        {/* Left Column: Benefits List */}
        <div className="flex flex-col gap-5 pl-16"> {/* padding-left added to move away from candle */}
          {benefits.map((text, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 text-white ${
                index === 0
                  ? "bg-blue-600 font-semibold px-4 py-2 rounded-md"
                  : ""
              }`}
            >
              <span className="text-lg">▶</span>
              <p className="text-base">{text}</p>
            </div>
          ))}
        </div>

        {/* Right Column: Bowl with Bottles */}
        <div className="flex justify-center">
          <img
            src={bowlWithBottlesImage}
            alt="Bottles in Wooden Bowl"
            className="w-80 md:w-[400px] object-contain"
          />
        </div>
      </div>
    </section>
  );
};

export default EssentialOilBenefits;
