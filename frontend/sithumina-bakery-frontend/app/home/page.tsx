import HeroBanner from '@/components/HeroBanner';
import ProductRow, { type Item } from '@/components/ProductRow';

const cakes: Item[] = [
  { id: '1', name: 'Chocolate Cake', price: 1500, image: '/product/download%20(7).png' },
  { id: '2', name: 'Vanilla Cake', price: 1200, image: '/product/download%20(10).png' },
  { id: '3', name: 'Blue Berry Cheese Cake', price: 1500, image: '/product/download%20(17).png' },
  { id: '4', name: 'Butter Cake', price: 1500, image: '/product/download%20(18).png' },
];

const pastries: Item[] = [
  { id: '5', name: 'Croissant', price: 500, image: '/product/download%20(12).png' },
  { id: '6', name: 'Danish pastry', price: 800, image: '/product/download%20(13).png' },
  { id: '7', name: 'Shortcrust Pastry', price: 1500, image: '/product/download%20(19).png' },
  { id: '8', name: 'Puff Pastry', price: 500, image: '/product/download%20(20).png' },
];

const sweets: Item[] = [
  { id: '9', name: 'CupCake', price: 450, image: '/product/download%20(14).png' },
  { id: '10', name: 'Chocolate Sweets', price: 650, image: '/product/download%20(15).png' },
  { id: '11', name: 'Donuts', price: 400, image: '/product/download%20(21).png' },
  { id: '12', name: 'Chocolate Pancake', price: 1100, image: '/product/download%20(22).png' },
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


