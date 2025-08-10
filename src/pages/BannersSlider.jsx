"use client"
import { Link } from "react-router-dom"
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'

export default function BannersSlider({ banners, loading }) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (!banners || banners.length === 0) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-gray-500">No promotional banners available</p>
      </div>
    )
  }

  const handleBannerClick = (banner) => {
    if (banner.link) {
      if (banner.link.startsWith("category:")) {
        const categorySlug = banner.link.replace("category:", "")
        return `/category/${categorySlug}`
      } else if (banner.link.startsWith("http")) {
        window.open(banner.link, "_blank")
        return null
      } else {
        return banner.link
      }
    }
    return null
  }

  return (
    <Swiper
      spaceBetween={20}
      slidesPerView={1}
      loop={true}
      speed={1000} // total duration of slide transition (ms)
      autoplay={{
        delay: 0,           // no delay between slides
        disableOnInteraction: false, // don't pause on interaction
      }}
      allowTouchMove={true}
    >
      {banners.map((banner, index) => {
        const linkTo = handleBannerClick(banner)

        const BannerContent = (
          <div
            key={index}
            className="w-full h-80 relative overflow-hidden rounded-xl group cursor-pointer"
          >
            <img
              src={banner.imageUrl || "/placeholder.svg"}
              alt={banner.title || "Promotional Banner"}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.target.src = "/placeholder.svg"
              }}
            />

            {/* Overlay with title/subtitle */}
            {(banner.title || banner.subtitle) && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
                {banner.title && (
                  <h3 className="text-white font-bold text-xl sm:text-2xl mb-1 drop-shadow-md">
                    {banner.title}
                  </h3>
                )}
                {banner.subtitle && (
                  <p className="text-white text-sm sm:text-base drop-shadow-md">
                    {banner.subtitle}
                  </p>
                )}
              </div>
            )}

            {/* Badges */}
            <div className="absolute top-4 right-4 flex gap-2">
              {banner.type && (
                <span className="px-3 py-1 bg-orange-500 text-white text-xs sm:text-sm font-medium rounded-full">
                  {banner.type}
                </span>
              )}
              {banner.status === "active" && (
                <span className="px-3 py-1 bg-green-500 text-white text-xs sm:text-sm font-medium rounded-full">
                  Active
                </span>
              )}
            </div>
          </div>
        )

        return (
          <SwiperSlide key={index}>
            {linkTo ? (
              <Link to={linkTo} className="block w-full h-full">
                {BannerContent}
              </Link>
            ) : (
              <div onClick={() => handleBannerClick(banner)} className="w-full h-full">
                {BannerContent}
              </div>
            )}
          </SwiperSlide>
        )
      })}
    </Swiper>
  )
}
