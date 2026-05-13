'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

function ProductCard({ p, inv, reserveStock, reservingId }: any) {
  const available = inv.totalStock - inv.reservedStock;
  const isReserving = reservingId === `${p.id}-${inv.warehouseId}`;
  const [quantity, setQuantity] = useState(1);

  // reset quantity if available stock drops below current quantity
  useEffect(() => {
    if (quantity > available && available > 0) {
      setQuantity(available);
    } else if (available === 0 && quantity !== 1) {
      setQuantity(1);
    }
  }, [available, quantity]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="p-6 flex-1 flex flex-col">
        <h2 className="text-xl font-bold text-slate-900 mb-2">{p.name}</h2>
        <p className="text-sm text-slate-500 mb-6 flex-1">{p.description}</p>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Price</span>
            <span className="font-semibold text-lg text-slate-900">${p.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Location</span>
            <span className="font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded-md">{inv.warehouse.name}</span>
          </div>
          <div className="flex justify-between items-center text-sm pt-3 border-t border-slate-100">
            <span className="text-slate-500">Available Stock</span>
            <span className={`font-bold ${available > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {available} {available === 1 ? 'unit' : 'units'}
            </span>
          </div>
        </div>
      </div>
      
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col space-y-4">
        {available > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600 font-medium">Quantity</span>
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-50 transition-colors"
                disabled={quantity <= 1 || isReserving}
              >
                -
              </button>
              <span className="w-8 text-center font-medium text-slate-900">{quantity}</span>
              <button 
                onClick={() => setQuantity(Math.min(available, quantity + 1))}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-50 transition-colors"
                disabled={quantity >= available || isReserving}
              >
                +
              </button>
            </div>
          </div>
        )}
        <button
          className="w-full py-2.5 px-4 rounded-lg font-medium transition-colors disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed bg-slate-900 hover:bg-slate-800 text-white"
          disabled={available <= 0 || isReserving} 
          onClick={() => reserveStock(p.id, inv.warehouseId, quantity)}
        >
          {isReserving ? 'Reserving...' : available > 0 ? `Reserve ${quantity} ${quantity === 1 ? 'Unit' : 'Units'}` : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [reservingId, setReservingId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => {
        if (data.error === 'DATABASE_NOT_CONFIGURED') {
          setDbError("Database URL not set. Please copy .env.example to .env and configure the PostgreSQL DATABASE_URL to start testing this preview.");
        } else if (data.error) {
          toast.error(data.error);
        } else {
          setProducts(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        toast.error("Failed to fetch products");
        setLoading(false);
      });
  }, []);

  const reserveStock = async (productId: string, warehouseId: string, quantity: number) => {
    setReservingId(`${productId}-${warehouseId}`);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, warehouseId, quantity })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reserve stock');

      toast.success('Reserved successfully! Please complete purchase.');
      router.push(`/reservations/${data.id}`);
    } catch(err: any) {
      toast.error(err.message);
    } finally {
      setReservingId(null);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-500">Loading products...</div>;

  if (dbError) {
    return (
      <div className="max-w-2xl mx-auto p-10 mt-10 space-y-4 bg-orange-50 border border-orange-200 rounded-lg text-center">
        <h2 className="text-xl font-bold text-orange-800">Database Missing</h2>
        <p className="text-orange-700">{dbError}</p>
        <div className="mt-4 p-4 bg-white rounded text-left overflow-auto border border-orange-100">
          <p className="text-sm font-mono text-slate-600 mb-2 whitespace-pre-wrap">
            {`# Edit .env file manually\nDATABASE_URL="postgresql://user:password@localhost:5432/inventory_db"`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <nav className="bg-white border-b border-slate-200 p-4 sm:p-6 mb-8 shadow-sm">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Product Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">Reserve products before checkout</p>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {products.map(p => 
            p.inventories.map((inv: any) => (
              <ProductCard 
                key={`${p.id}-${inv.warehouseId}`} 
                p={p} 
                inv={inv} 
                reserveStock={reserveStock} 
                reservingId={reservingId} 
              />
            ))
          )}
        </div>
      </main>
    </div>
  )
}
