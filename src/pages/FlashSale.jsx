import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import moringa from "../assets/slider2.jpg";
import oil from "../assets/slider1.png";

const FlashSale = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Set the end date for the flash sale (e.g., a specific date/time in the future)
    // For this example, let's set it to roughly 5 days, 12 hours, 40 minutes, 22 seconds from now (current time: Monday, August 4, 2025 at 7:15:28 AM IST).
    const endDate = new Date('2025-08-09T19:55:50'); // Example: Aug 9, 2025, 7:55:50 PM IST

    const calculateTimeLeft = () => {
      const difference = +endDate - +new Date();
      let timeLeft = {};

      if (difference > 0) {
        timeLeft = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      } else {
        timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 }; // Sale ended
      }
      return timeLeft;
    };

    // Initialize with calculated time
    setTimeLeft(calculateTimeLeft());

    const countdown = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(countdown);
  }, []);

  const format = (val) => String(val).padStart(2, "0");

  const timerComponents = [];
  // Ensure "Sale Ended!" is shown if the time is 0 for all units
  const isSaleEnded = Object.values(timeLeft).every(val => val === 0);

  if (!isSaleEnded) {
    Object.keys(timeLeft).forEach((interval, index, array) => {
      // Only show the component if its value is greater than 0, or if it's seconds and there's still time left in other units
      if (timeLeft[interval] > 0 || (interval === 'seconds' && (timeLeft.days > 0 || timeLeft.hours > 0 || timeLeft.minutes > 0 || timeLeft.seconds > 0))) {
        timerComponents.push(
          <div key={interval} className="flex flex-col items-center">
            <p className="text-3xl md:text-4xl font-extrabold drop-shadow-lg">{format(timeLeft[interval])}</p>
            <span className="text-sm md:text-base font-normal uppercase text-white tracking-wider">{interval}</span>
          </div>
        );
        // Add separator if it's not the last component and there's still time remaining in subsequent units
        if (index < array.length - 1 && (timeLeft[array[index + 1]] > 0 || (array[index + 1] === 'seconds' && (timeLeft.days > 0 || timeLeft.hours > 0 || timeLeft.minutes > 0)))) {
          timerComponents.push(
            <span key={`separator-${interval}`} className="text-3xl md:text-4xl font-extrabold text-white">:</span>
          );
        }
      }
    });
  }


  return (
    <section className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-10 items-center my-12 md:my-20 px-4 lg:px-16 min-h-[500px]">
      {/* Left Section: Countdown - Now takes 2/4 (1/2) of the width on medium screens and up */}
      <div className="
        relative
        text-white
        h-full
        flex
        flex-col
        justify-center
        items-center
        text-center
        space-y-6
        p-8 md:p-12 lg:p-16
        rounded-3xl
        shadow-2xl
        bg-[#53A15D]
        border-[10px] border-[#3d67489c]
        transform transition-all duration-300 hover:scale-[1.01] hover:shadow-3xl
        py-16
        md:col-span-2 /* CHANGED: This makes the left section take 2 out of 4 columns */
      ">
        {/* Decorative elements (optional) */}
        <div className="absolute top-4 left-4 text-white text-opacity-30 text-5xl font-bold rotate-12 -translate-x-1/2 -translate-y-1/2 select-none opacity-20">SALE</div>
        <div className="absolute bottom-4 right-4 text-white text-opacity-30 text-5xl font-bold -rotate-12 translate-x-1/2 translate-y-1/2 select-none opacity-20">DEAL</div>

        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-2 leading-tight drop-shadow-xl animate-pulse-slight">
          <span className="text-[#3D6748]">FLASH</span> <span className="text-white">SALE!</span>
        </h2>
        <p className="text-white font-semibold text-lg md:text-xl mb-4 text-shadow-md">
          Get 20% OFF on all items for a limited time!
        </p>

        <div className="flex justify-center space-x-4 md:space-x-6 text-center">
          {timerComponents.length ? timerComponents : <span className="text-xl md:text-2xl font-bold">Sale Ended!</span>}
        </div>

        <Link
          to="/shop"
          className="
            bg-white
            text-[#3D6748]
            font-extrabold
            py-3 md:py-4
            px-12 md:px-16
            rounded-full
            hover:bg-gray-100
            hover:scale-105
            transition-all duration-300
            mt-8
            shadow-lg hover:shadow-xl
            uppercase tracking-wider
          "
        >
          SHOP NOW
        </Link>
      </div>

      {/* Product Cards Container - Now takes 2/4 (1/2) of the width on medium screens and up */}
      <div className="
        flex flex-col md:flex-row gap-6 h-full justify-center items-center
        md:col-span-2 /* CHANGED: The two cards together now take 2 out of 4 columns */
        p-4
      ">
        {/* First Card */}
        <div className="
          relative
          rounded-2xl
          overflow-hidden
          p-2.5
          bg-gradient-to-br from-[#E0E0E0] to-white
          h-[300px] md:h-[350px] lg:h-[400px]
          w-[220px] md:w-[250px] lg:w-[280px]
          flex
          items-center
          justify-center
          shadow-xl
          transform transition-all duration-300 hover:scale-105 hover:shadow-2xl
        ">
          <div className="absolute inset-0 border-[4px] border-white rounded-2xl z-10"></div>
          <img
            src={moringa}
            alt="Moringa Product"
            className="rounded-xl object-contain w-full h-full p-2.5 z-20"
          />
          <span className="absolute bottom-4 left-0 right-0 text-center font-bold text-lg text-[#3D6748] bg-white bg-opacity-80 py-1 px-2 rounded-b-xl z-30">Moringa Powder</span>
        </div>

        {/* Second Card */}
        <div className="
          relative
          rounded-2xl
          overflow-hidden
          p-2.5
          bg-gradient-to-br from-[#E0E0E0] to-white
          h-[300px] md:h-[350px] lg:h-[400px]
          w-[220px] md:w-[250px] lg:w-[280px]
          flex
          items-center
          justify-center
          shadow-xl
          transform transition-all duration-300 hover:scale-105 hover:shadow-2xl
        ">
          <div className="absolute inset-0 border-[4px] border-white rounded-2xl z-10"></div>
          <img
            src={oil}
            alt="Oil Product"
            className="rounded-xl object-contain w-full h-full p-2.5 z-20"
          />
          <span className="absolute bottom-4 left-0 right-0 text-center font-bold text-lg text-[#3D6748] bg-white bg-opacity-80 py-1 px-2 rounded-b-xl z-30">Natural Oil</span>
        </div>
      </div>
    </section>
  );
};

export default FlashSale;