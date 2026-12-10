// app/products/[id]/reserve/page.tsx  (no 'use client')
import ReserveClient from './ReserveClient';
import { getAllProducts } from '../../../../lib/store';

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ id: p.id }));
}

export default function ReservePage() {
  return <ReserveClient />;
}