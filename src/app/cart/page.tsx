
'use client';
import Link from 'next/link'; import Image from 'next/image'; import { useStore } from '@/context/StoreContext'; import { Minus, Plus } from 'lucide-react';
import { formatPKR } from '@/data/products';
export default function CartPage(){
  const { cart, updateQty, removeFromCart, cartTotal, settings } = useStore();
  const shipping = cartTotal>=settings.freeAbove||cartTotal===0?0:settings.deliveryFee;
  if(cart.length===0) return <main className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="font-serif text-3xl">Your cart is empty</h1><Link href="/collections/new-in" className="inline-block mt-5 bg-brand text-white px-6 py-3">Continue Shopping</Link></main>;
  return (<main className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-[1fr_320px] gap-8">
    <div><h1 className="font-serif text-3xl mb-5">Shopping Cart</h1>{cart.map(it=>(
      <div key={it.product.slug+it.size} className="flex gap-4 border-b py-4"><Image src={it.product.images[0]} alt={it.product.name} width={90} height={110} className="object-cover w-[90px] h-[110px]" />
      <div className="flex-1"><Link href={`/products/${it.product.slug}`} className="font-medium">{it.product.name}</Link><p className="text-xs text-gray-500">{it.colour} / {it.size}</p>
      <div className="flex items-center gap-2 mt-2"><button onClick={()=>updateQty(it.product.slug,it.size,-1)} className="border px-2 py-1 flex items-center" aria-label="Decrease quantity"><Minus className="h-3 w-3" /></button><span>{it.qty}</span><button onClick={()=>updateQty(it.product.slug,it.size,1)} className="border px-2 py-1 flex items-center" aria-label="Increase quantity"><Plus className="h-3 w-3" /></button><button onClick={()=>removeFromCart(it.product.slug,it.size)} className="text-red-600 text-xs underline ml-2">Remove</button></div></div>
      <p className="font-semibold">{formatPKR(it.product.price*it.qty)}</p></div>))}</div>
    <div className="border p-5 h-fit md:sticky md:top-32"><h2 className="font-serif text-xl mb-4">Order Summary</h2>
      <div className="flex justify-between text-sm py-1"><span>Subtotal</span><span>{formatPKR(cartTotal)}</span></div>
      <div className="flex justify-between text-sm py-1"><span>Shipping</span><span>{shipping===0?'FREE':formatPKR(shipping)}</span></div>
      <div className="flex justify-between font-bold border-t pt-3 mt-2"><span>Total</span><span>{formatPKR(cartTotal+shipping)}</span></div>
      <Link href="/checkout" className="block text-center bg-brand text-white py-3 font-semibold mt-5">Proceed to Checkout</Link>
      <Link href="/collections/new-in" className="block text-center text-sm underline mt-3">Continue Shopping</Link></div>
  </main>);
}
