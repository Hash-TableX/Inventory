'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';

export default function ReservationPage() {
  const router = useRouter();
  const params = useParams();
  const reservationId = params.id as string;

  const [reservation, setReservation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetch(`/api/reservations/${reservationId}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) {
          toast.error(data.error);
          router.push('/');
        } else {
          setReservation(data);
          updateTimer(new Date(data.expiresAt));
        }
        setLoading(false);
      });
  }, [reservationId, router]);

  const updateTimer = (expiresAt: Date) => {
    const diff = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
    setTimeLeft(diff > 0 ? diff : 0);
  };

  useEffect(() => {
    if (!reservation || reservation.status !== 'PENDING') return;
    const interval = setInterval(() => {
      updateTimer(new Date(reservation.expiresAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [reservation]);

  const handleAction = async (action: 'confirm' | 'release') => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/${action}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(action === 'confirm' ? 'Purchase successfully confirmed!' : 'Reservation cancelled.');
      setReservation({ ...reservation, status: data.status });
    } catch(err: any) {
      toast.error(err.message);
      if (err.message.toLowerCase().includes('expired')) {
        setReservation({ ...reservation, status: 'RELEASED' });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-500 min-h-screen bg-slate-50">Loading reservation details...</div>;
  if (!reservation) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <nav className="bg-white border-b border-slate-200 p-4 sm:p-6 mb-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Inventory Reservation System</h1>
            <p className="text-sm text-slate-500 mt-1">Reserve products before checkout</p>
          </div>
          <button 
            onClick={() => router.push('/')}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors hidden sm:block"
          >
            &larr; Back to Products
          </button>
        </div>
      </nav>

      <div className="max-w-xl mx-auto p-4 sm:p-6 px-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Checkout Summary</h2>
            <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${
              reservation.status === 'PENDING' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 
              reservation.status === 'CONFIRMED' ? 'bg-green-100 text-green-800 border border-green-200' : 
              'bg-slate-200 text-slate-700 border border-slate-300'
            }`}>
              {reservation.status}
            </span>
          </div>
          
          <div className="p-6 space-y-8">
            <div className="space-y-4">
              <div className="flex flex-col space-y-3 text-sm">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Product</span>
                  <span className="font-semibold text-slate-900">{reservation.product.name}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Quantity</span>
                  <span className="text-slate-900">{reservation.quantity} unit</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span className="text-slate-900">{reservation.warehouse.name}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Total Amount</span>
                  <span className="font-bold text-slate-900 text-lg">${(reservation.product.price * reservation.quantity).toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {reservation.status === 'PENDING' && (
              <div className={`p-6 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                timeLeft < 60 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200 shadow-[0_2px_8px_rgb(0,0,0,0.02)]'
              }`}>
                <p className={`text-sm font-medium mb-2 uppercase tracking-wider ${timeLeft < 60 ? 'text-red-600' : 'text-slate-500'}`}>
                  Reservation Expires In
                </p>
                <div className="flex items-baseline space-x-1">
                  <p className={`font-mono text-5xl font-bold tracking-tight ${timeLeft < 60 ? 'text-red-600 animate-pulse' : 'text-slate-800'}`}>
                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                  </p>
                </div>
                {timeLeft === 0 && <p className="text-red-500 text-center text-sm mt-3 font-medium px-4 py-1.5 bg-red-100 rounded-md">Reservation expired.</p>}
              </div>
            )}

            {reservation.status === 'CONFIRMED' && (
              <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-center space-y-2">
                <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h4 className="text-green-800 text-lg font-bold">Purchase Complete!</h4>
                <p className="text-green-600 text-sm">Order #{reservation.id.slice(-8).toUpperCase()}</p>
                <p className="text-green-700 text-sm mt-2">Check your email for the receipt.</p>
              </div>
            )}

            {reservation.status === 'RELEASED' && (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <div className="mx-auto w-12 h-12 bg-slate-200 text-slate-500 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </div>
                <p className="text-slate-700 font-medium">This reservation was cancelled or expired.</p>
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
            {reservation.status === 'PENDING' && timeLeft > 0 ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  className="w-full sm:w-1/3 py-2.5 px-4 rounded-lg font-medium border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50" 
                  onClick={() => handleAction('release')}
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button 
                  className="w-full sm:w-2/3 py-2.5 px-4 rounded-lg font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors disabled:opacity-50" 
                  onClick={() => handleAction('confirm')}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : 'Confirm Purchase'}
                </button>
              </div>
            ) : (
              <button 
                className="w-full py-2.5 px-4 rounded-lg font-medium border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors" 
                onClick={() => router.push('/')}
              >
                Return to Products
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
