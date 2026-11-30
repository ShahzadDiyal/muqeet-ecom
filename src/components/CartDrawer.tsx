
'use client';
import Link from 'next/link'; import Image from 'next/image';
import { X, Minus, Plus } from 'lucide-react';
import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products';
export default function CartDrawer(){
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart, cartTotal, settings } = useStore();
  if(!cartOpen) return null;
  const shipping = cartTotal >= settings.freeAbove || cartTotal===0 ? 0 : settings.deliveryFee;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={()=>setCartOpen(false)} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white flex flex-col">
        <div className="flex justify-between items-center p-4 border-b"><h3 className="font-serif text-lg">Your Cart ({cart.length})</h3><button onClick={()=>setCartOpen(false)} aria-label="Close cart"><X className="h-6 w-6" /></button></div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length===0 && <p className="text-gray-500 text-center py-10">Your cart is empty.<br/><Link href="/collections/new-in" onClick={()=>setCartOpen(false)} className="text-gold underline">Continue shopping</Link></p>}
          {cart.map(it=>(
            <div key={it.product.slug+it.size+it.colour} className="flex gap-3 border-b pb-4">
              <Image src={it.product.images[0]} alt={it.product.name} width={80} height={100} className="object-cover w-20 h-24" />
              <div className="flex-1">
                <p className="text-sm font-medium">{it.product.name}</p>
                <p className="text-xs text-gray-500">{it.colour} / {it.size}</p>
                <div className="flex items-center gap-2 mt-2"><button onClick={()=>updateQty(it.product.slug,it.size,-1)} className="border px-2 py-1 flex items-center" aria-label="Decrease quantity"><Minus className="h-3 w-3" /></button><span>{it.qty}</span><button onClick={()=>updateQty(it.product.slug,it.size,1)} className="border px-2 py-1 flex items-center" aria-label="Increase quantity"><Plus className="h-3 w-3" /></button>
                <button onClick={()=>removeFromCart(it.product.slug,it.size)} className="text-red-600 text-xs ml-2 underline">Remove</button></div>
              </div>
              <p className="font-semibold text-sm">{formatPKR(it.product.price*it.qty)}</p>
            </div>))}
        </div>
        {cart.length>0 && <div className="p-4 border-t space-y-2">
          <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold">{formatPKR(cartTotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Shipping</span><span>{shipping===0?'FREE':formatPKR(shipping)}</span></div>
          <p className="text-xs text-gray-500">{cartTotal>=settings.freeAbove?'You have FREE shipping!':`Add ${formatPKR(settings.freeAbove-cartTotal)} more for FREE shipping.`}</p>
          <Link href="/checkout" onClick={()=>setCartOpen(false)} className="block text-center bg-black text-white py-3 font-semibold">Checkout — {formatPKR(cartTotal+shipping)}</Link>
          <Link href="/cart" onClick={()=>setCartOpen(false)} className="block text-center border py-2.5 text-sm">View Cart</Link>
        </div>}
      </div>
    </div>
  );
}
