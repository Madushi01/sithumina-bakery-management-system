import HeroBanner from '@/components/HeroBanner';
import ProductRow, { type Item } from '@/components/ProductRow';

// Put the images in public/images/products/
const cakes: Item[] = [
  { id: 'c1', name: 'Chocolate Cake', price: 1500, image: 'product/download%20(7).png' },
  { id: 'c2', name: 'Vanilla Cake', price: 1200, image: 'product/download%20(10).png' },
  { id: 'c3', name: 'Blue Berry Cheese Cake', price: 1500, image: 'product/download%20(17).png' },
  { id: 'c4', name: 'Butter Cake', price: 1500, image: 'product/download%20(18).png' },
];

const pastries: Item[] = [
  { id: 'p1', name: 'Croissant', price: 500, image: 'product/download%20(12).png' },
  { id: 'p2', name: 'Danish pastry', price: 800, image: 'product/download%20(13).png' },
  { id: 'p3', name: 'Shortcrust Pastry', price: 1500, image: 'product/download%20(20).png' },
  { id: 'p4', name: 'Puff Pastry', price: 500, image: 'product/download%20(20).png' },
];

const sweets: Item[] = [
  { id: 's1', name: 'CupCake', price: 450, image: 'product/download%20(14).png' },
  { id: 's2', name: 'Chocolate Sweets', price: 650, image: 'product/download%20(15).png' },
  { id: 's3', name: 'Donuts', price: 400, image: 'product/download%20(21).png' },
  { id: 's4', name: 'Chocolate Pancake', price: 1100, image: 'product/download%20(22).png' },
];

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <h2 className="my-3 text-center text-lg font-bold">Best Items</h2>
      <ProductRow title="Cake" href="/products?category=cake" items={cakes} />
      <ProductRow title="Pastry" href="/products?category=pastry" items={pastries} />
      <ProductRow title="Sweets" href="/products?category=sweets" items={sweets} />
    </>
  );
}