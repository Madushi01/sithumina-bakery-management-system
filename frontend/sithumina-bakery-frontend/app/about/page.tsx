import Link from 'next/link';
import { FaBirthdayCake, FaHeart, FaLeaf } from 'react-icons/fa';

const features = [
  { icon: FaLeaf, title: 'Fresh Ingredients', text: 'Baked every day with carefully chosen ingredients.' },
  { icon: FaBirthdayCake, title: 'Custom Cakes', text: 'Celebration cakes made the way you imagine them.' },
  { icon: FaHeart, title: 'Made with Love', text: 'Every order is prepared with care for your table.' },
];

export default function AboutPage() {
  return (
    <>
      {/* Banner */}
      <section className="grid items-center gap-6 bg-[#fff5ea] px-6 py-6 md:grid-cols-2 md:px-14">
        <div>
          <h1 className="text-3xl font-bold text-[#8b5e3c]">About Sithumina Bakery</h1>
          <p className="mt-3 max-w-md text-sm font-bold">
            “Bringing freshness, quality and happiness to every table through delicious bakery creations.”
          </p>
        </div>
        <img src="/product/Sithumina Bakery_ Freshly Baked Warmth.png" alt="Sithumina Bakery breads, cakes and cookies" className="h-44 w-full rounded object-cover" />
      </section>

      {/* Our Story */}
      <section className="mx-auto grid max-w-6xl items-center gap-6 px-6 py-8 md:grid-cols-2 md:px-14">
        <div>
          <h2 className="text-xl font-bold text-[#8b5e3c]">Our Story</h2>
          <p className="mt-2 text-sm font-bold leading-relaxed">
            “Sithumina Bakery is a local bakery based in Galle, Sri Lanka. We are committed to providing fresh,
            delicious and quality bakery products to our customers. From everyday bread to special celebration
            cakes, we aim to make every occasion memorable.”
          </p>
        </div>
        <img src="/product/Sithumina Bakery Showcase.png" alt="Sithumina Bakery order online" className="h-40 w-full max-w-sm rounded object-cover" />
      </section>

      {/* What makes us special */}
      <section className="mx-auto max-w-6xl px-6 md:px-14">
        <h2 className="text-xl font-bold text-[#8b5e3c]">What Makes Us Special?</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex h-40 flex-col items-center justify-center rounded-lg border border-gray-800 bg-[#fff5ea] p-4 text-center">
              <Icon className="text-2xl text-[#8b5e3c]" />
              <h3 className="mt-2 text-sm font-bold">{title}</h3>
              <p className="mt-1 text-xs font-semibold">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Owner */}
      <section className="mx-auto mb-8 mt-8 flex max-w-6xl flex-col justify-between gap-4 px-6 sm:flex-row sm:items-end md:px-14">
        <div>
          <h2 className="text-lg font-bold text-[#8b5e3c]">Meet Our Bakery Owner</h2>
          <p className="mt-2 text-sm font-bold">Mr. R. Sarath Kumara</p>
          <p className="text-sm font-bold">Owner – Sithumina Bakery</p>
          <p className="text-sm font-bold">“Dedicated to providing quality bakery products and satisfying our customers.”</p>
        </div>
        <Link href="/contact" className="rounded-md bg-[#8b5e3c] px-8 py-2 text-center text-sm font-semibold text-white hover:bg-[#744c2f]">
          Contact Us
        </Link>
      </section>
    </>
  );
}