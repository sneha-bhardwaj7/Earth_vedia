"use client"

import { useState, useEffect } from "react"
import { FaChevronLeft, FaChevronRight } from "react-icons/fa"
import { sliderData } from "../data/sliderData"

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0)

  // Auto-slide functionality
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderData.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % sliderData.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + sliderData.length) % sliderData.length)
  }

  return (
    <div className="relative w-full">
      {/* Hero Slider Section */}
      <section className="relative h-64 md:h-96 lg:h-[550px] overflow-hidden">
        <div className="relative w-full h-full">
          {sliderData.map((slide, index) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-500 ${
                index === currentSlide ? "opacity-100" : "opacity-0"
              }`}
            >
              <img
                src={slide.image || "/placeholder.svg"}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0  bg-opacity-30 flex items-center justify-center">
                <div className="text-center text-white px-4">
                  <h1 className="text-2xl md:text-4xl lg:text-6xl font-bold mb-2 md:mb-4">
                    {slide.title}
                  </h1>
                  <p className="text-sm md:text-lg lg:text-xl">{slide.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Slider Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-1 md:p-2 transition-all"
        >
          <FaChevronLeft className="w-4 h-4 md:w-6 md:h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-2 md:right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-1 md:p-2 transition-all"
        >
          <FaChevronRight className="w-4 h-4 md:w-6 md:h-6" />
        </button>
      </section>

      {/* Slider Dots Outside */}
      <div className="mt-4 flex justify-center space-x-2">
        {sliderData.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentSlide ? "bg-pink-600" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroSlider
