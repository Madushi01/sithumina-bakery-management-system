import { FaEnvelope, FaFacebook, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaTwitter } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-[#f6e7dc] px-6 pb-3 pt-5 text-[#3b1f0b]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 sm:flex-row">
        <ul className="space-y-1.5 text-sm font-bold">
          <li className="flex items-center gap-2">
            <FaMapMarkerAlt className="text-red-600" />
            No.566, Akuressa Road, Nugaduwa, Galle, Sri Lanka
          </li>
          <li className="flex items-center gap-2">
            <FaPhoneAlt /> +94 7765538487
          </li>
          <li className="flex items-center gap-2">
            <FaEnvelope className="text-gray-500" /> info@sithuminabakery.com
          </li>
        </ul>

        <div className="sm:text-center">
          <p className="mb-2 text-sm font-semibold text-[#8b5e3c]">Connect with us</p>
          <div className="flex gap-4 text-3xl text-black sm:justify-center">
            <a href="#" aria-label="Facebook"><FaFacebook /></a>
            <a href="#" aria-label="Instagram"><FaInstagram /></a>
            <a href="#" aria-label="Twitter"><FaTwitter /></a>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] font-bold">
        Copyright © 2026 Sithumina Bakery. All Rights Reserved.
      </p>
    </footer>
  );
}