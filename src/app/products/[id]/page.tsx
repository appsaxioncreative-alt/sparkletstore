import ProductDetailClient from './ProductDetailClient';
import { getAllProducts } from '../../../lib/store';

export async function generateStaticParams() {
  const products = await getAllProducts();

  return products.map((product) => ({
    id: product.id,
  }));
}

export default function ProductDetailPage() {
  return <ProductDetailClient />;
}