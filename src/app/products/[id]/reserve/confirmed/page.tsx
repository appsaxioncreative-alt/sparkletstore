import ConfirmedClient from './ConfirmedClient';
import { getAllProducts } from '../../../../../lib/store';

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ id: p.id }));
}

export default function ConfirmedPage() {
  return <ConfirmedClient />;
}