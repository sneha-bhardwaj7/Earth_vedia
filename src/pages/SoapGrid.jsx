const SoapGrid = () => {
  const soapImages = [
    "../assets/soap1.jpg",
    "../assets/soap2.jpg",
    "../assets/soap3.jpg",
    "../assets/soap4.jpg",
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">
          SOAP COLLECTION
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {soapImages.map((src, index) => (
            <div key={index} className="w-full h-[300px] overflow-hidden rounded-2xl shadow-lg">
              <img
                src={src}
                alt={`Soap ${index + 1}`}
                className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SoapGrid;
