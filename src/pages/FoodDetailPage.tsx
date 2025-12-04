import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import { getFoodDetails, orderFood } from '../api/food';
import { ArrowLeft, Star, MapPin, Clock, Phone, CheckCircle, ShoppingBag } from 'lucide-react';
import BottomTabs from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import SuccessNotification from '../components/SuccessNotification';
import { tempRecords } from '../lib/tempRecords';

type FoodDetails = {
  id: number;
  name: string;
  address: string;
  cuisine: string;
  priceRange: string;
  rating: number;
  isOpenNow: boolean;
  description: string;
  images: string[];
  hours: string;
  phone: string;
  menu: Array<{ id: number; name: string; price: number; category: string }>;
  reviews: Array<{ author: string; rating: number; comment: string }>;
  mapUrl: string;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

export default function FoodDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [food, setFood] = useState<FoodDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('food');
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState({ title: '', message: '' });
  const [currentOrder, setCurrentOrder] = useState<{ orderId: string; estimatedTime: string; total: number } | null>(null);

  useEffect(() => {
    if (id) {
      loadFood();
      // Sprawdź czy jest zamówienie dla tej restauracji
      const orders = tempRecords.getOrders();
      const order = orders.find(o => o.restaurantId === parseInt(id));
      if (order) {
        setCurrentOrder({
          orderId: order.id,
          estimatedTime: order.estimatedTime,
          total: order.total
        });
      }
    }
  }, [id]);

  const loadFood = async () => {
    try {
      const data = await getFoodDetails(parseInt(id!));
      setFood(data);
    } catch (error) {
      console.error('Failed to load food:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: { id: number; name: string; price: number }) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleOrder = async () => {
    if (cart.length === 0) {
      alert('Koszyk jest pusty');
      return;
    }

    try {
      const result = await orderFood(parseInt(id!), {
        items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
        total: getTotal()
      });
      
      // Dodaj do tymczasowych zamówień
      tempRecords.addOrder({
        restaurantId: parseInt(id!),
        restaurantName: food.name,
        items: cart.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        total: getTotal(),
        estimatedTime: result.estimatedTime
      });
      
      // Ustaw aktualne zamówienie
      setCurrentOrder({
        orderId: result.orderId,
        estimatedTime: result.estimatedTime,
        total: getTotal()
      });
      
      setSuccessData({
        title: 'Zamówienie przyjęte!',
        message: `ID: ${result.orderId} • Szacowany czas: ${result.estimatedTime}`
      });
      setShowSuccess(true);
      setCart([]);
      setShowCart(false);
    } catch (error) {
      console.error('Order failed:', error);
      alert('Błąd zamówienia');
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'places') navigate('/places');
    else if (tab === 'calendar') navigate('/calendar');
    else if (tab === 'food') navigate('/food');
    else if (tab === 'startups') navigate('/startups');
  };

  if (loading) {
    return (
      <MobileShell>
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-gray-500">Ładowanie...</p>
        </div>
      </MobileShell>
    );
  }

  if (!food) {
    return (
      <MobileShell>
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-gray-500">Restauracja nie znaleziona</p>
        </div>
      </MobileShell>
    );
  }

  const menuByCategory = food.menu.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof food.menu>);

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/food')}
            className="p-2 hover:bg-light-gray rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-dark" />
          </button>
          <h1 className="font-heading text-dark text-xl flex-1">Szczegóły</h1>
        </div>

        <div className="flex-1 overflow-y-auto pb-40">
          {/* Image gallery */}
          <div className="px-6 mb-6">
            <div className="relative h-64 rounded-2xl overflow-hidden bg-light-gray">
              <img
                src={food.images && food.images.length > 0 ? food.images[mainImageIndex] : food.imageUrl}
                alt={food.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = food.imageUrl;
                }}
              />
            </div>
            {food.images && food.images.length > 1 && (
              <div className="flex gap-2 mt-2">
                {food.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setMainImageIndex(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      mainImageIndex === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${food.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info section */}
          <div className="px-6 mb-6">
            <h2 className="font-heading text-dark text-2xl mb-2">{food.name}</h2>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-gray-500" />
              <p className="font-body text-sm text-gray-600">{food.address}</p>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow fill-yellow" />
                <span className="font-body text-sm text-dark">{food.rating}</span>
              </div>
              <span className="font-body text-sm text-gray-600">{food.priceRange}</span>
              <span className={`font-body text-xs px-2 py-1 rounded-full ${
                food.isOpenNow ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {food.isOpenNow ? 'Otwarte' : 'Zamknięte'}
              </span>
            </div>
            <p className="font-body text-sm text-gray-700 mb-4">{food.description}</p>

            {/* Contact info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <p className="font-body text-sm text-gray-600">{food.hours}</p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-500" />
                <p className="font-body text-sm text-gray-600">{food.phone}</p>
              </div>
            </div>

            {/* Menu */}
            <div className="mb-6">
              <h3 className="font-heading text-dark text-lg mb-4">Menu</h3>
              {Object.entries(menuByCategory).map(([category, items]) => (
                <div key={category} className="mb-4">
                  <p className="font-body text-sm font-medium text-dark mb-2">{category}</p>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-light-gray rounded-xl mb-2"
                    >
                      <div className="flex-1">
                        <p className="font-body text-sm text-dark">{item.name}</p>
                        <p className="font-body text-xs text-gray-600">{item.price} PLN</p>
                      </div>
                      <button
                        onClick={() => addToCart(item)}
                        className="bg-primary text-white px-4 py-2 rounded-full font-body text-xs font-medium hover:opacity-90"
                      >
                        Dodaj
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Additional Info */}
            <div className="bg-light-gray rounded-xl p-4 mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">O restauracji</p>
              <p className="font-body text-xs text-gray-600 mb-2">
                {food.name} to miejsce, które łączy w sobie tradycję z nowoczesnością. Nasza kuchnia opiera się na
                świeżych, lokalnych składnikach, przygotowywanych z pasją przez doświadczonych kucharzy.
              </p>
              <p className="font-body text-xs text-gray-600">
                Oferujemy szeroki wybór dań, od tradycyjnych polskich potraw po nowoczesne interpretacje klasycznych
                smaków. Nasze menu jest regularnie aktualizowane, aby zaspokoić nawet najbardziej wymagające podniebienia.
              </p>
            </div>

            {/* Atmosphere */}
            <div className="mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">Atmosfera</p>
              <p className="font-body text-xs text-gray-600">
                Restauracja oferuje przytulną, kameralną atmosferę idealną zarówno na romantyczną kolację, jak i spotkanie
                biznesowe. Nasze wnętrze zostało zaprojektowane z myślą o komforcie gości, łącząc elegancję z funkcjonalnością.
              </p>
            </div>

            {/* Reviews */}
            {food.reviews.length > 0 && (
              <div className="mb-4">
                <p className="font-heading text-dark text-lg mb-2">Opinie klientów</p>
                {food.reviews.map((review, idx) => (
                  <div key={idx} className="bg-light-gray rounded-xl p-3 mb-2">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-body text-sm font-medium text-dark">{review.author}</p>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={i < review.rating ? 'text-yellow' : 'text-gray-300'}>★</span>
                        ))}
                      </div>
                    </div>
                    <p className="font-body text-xs text-gray-600">{review.comment}</p>
                  </div>
                ))}
                <div className="bg-light-gray rounded-xl p-3 mb-2">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-body text-sm font-medium text-dark">Tomasz K.</p>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < 4 ? 'text-yellow' : 'text-gray-300'}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className="font-body text-xs text-gray-600">
                    Świetne jedzenie i miła obsługa. Polecam na każdą okazję!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cart and bottom tabs */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-light-gray">
          {currentOrder ? (
            <div className="px-6 py-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-body text-sm font-medium text-green-800">Zamówienie przyjęte</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-green-600" />
                    <span className="font-body text-green-700">ID: {currentOrder.orderId}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-green-600" />
                    <span className="font-body text-green-700">Szacowany czas: {currentOrder.estimatedTime}</span>
                  </div>
                  <div className="font-body text-xs text-green-600 mt-2">
                    Kwota: {currentOrder.total.toFixed(2)} PLN
                  </div>
                </div>
              </div>
            </div>
          ) : cart.length > 0 && (
            <div className="px-6 py-3 border-b border-light-gray">
              <button
                onClick={() => setShowCart(!showCart)}
                className="w-full flex items-center justify-between"
              >
                <span className="font-body text-sm text-dark">
                  Koszyk ({cart.reduce((sum, item) => sum + item.quantity, 0)})
                </span>
                <span className="font-body text-sm font-medium text-primary">
                  {getTotal().toFixed(2)} PLN
                </span>
              </button>
            </div>
          )}
          {showCart && cart.length > 0 && (
            <div className="px-6 py-4 border-b border-light-gray max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between mb-3">
                  <div className="flex-1">
                    <p className="font-body text-sm text-dark">{item.name}</p>
                    <p className="font-body text-xs text-gray-600">{item.price} PLN</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center bg-light-gray rounded-full font-body text-sm"
                    >
                      -
                    </button>
                    <span className="font-body text-sm text-dark w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center bg-light-gray rounded-full font-body text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
              <button
                onClick={handleOrder}
                className="w-full bg-primary text-white py-3 px-6 rounded-full font-body font-medium mt-4 hover:opacity-90"
              >
                Zamów ({getTotal().toFixed(2)} PLN)
              </button>
            </div>
          )}

          <BottomTabs activeTab={activeTab} onTabChange={handleTabChange} />
        </div>

        {/* Success Notification */}
        <SuccessNotification
          show={showSuccess}
          onClose={() => setShowSuccess(false)}
          title={successData.title}
          message={successData.message}
          type="order"
        />
      </div>
    </MobileShell>
  );
}

