import React, { useEffect, useState } from 'react';
import MobileShell from '../components/MobileShell';
import FoodCard from '../components/FoodCard';
import BottomTabs from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import { getFood } from '../api/food';
import type { FoodItem } from '../api/food';
import { useNavigate } from 'react-router-dom';
import ChatBotButton from '../components/ChatBotButton';

export default function FoodPage() {
  const navigate = useNavigate();
  const [food, setFood] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('food');

  useEffect(() => {
    void loadFood();
  }, []);

  const loadFood = async () => {
    try {
      const data = await getFood();
      setFood(data);
    } catch (error) {
      console.error('Failed to load food:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);

    if (tab === 'places') {
      navigate('/places');
    } else if (tab === 'calendar') {
      navigate('/calendar');
    } else if (tab === 'startups') {
      navigate('/startups');
    }
    // 'food' zostaje na tej stronie
  };

  return (
      <MobileShell>
        <div className="flex-1 flex flex-col overflow-hidden bg-[#f6f7fb] relative">
          {/* Header */}
          <div className="px-6 pt-12 pb-4">
            <h1 className="font-heading text-dark text-2xl mb-1">Jedzenie</h1>
            <p className="font-body text-sm text-gray-600">
              Znajdź restauracje i kawiarnie
            </p>
          </div>

          {/* Lista kart */}
          <div className="flex-1 overflow-y-auto px-4 pb-2">
            {loading ? (
                <div className="flex items-center justify-center h-64">
                  <p className="font-body text-gray-500">Ładowanie...</p>
                </div>
            ) : food.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                  <p className="font-body text-gray-500">Brak miejsc z jedzeniem</p>
                </div>
            ) : (
                food.map((item) => <FoodCard key={item.id} food={item} />)
            )}
          </div>

          {/* Dolny pasek z kategoriami */}
          <div className="px-4 pb-6">
            <BottomTabs activeTab={activeTab} onTabChange={handleTabChange} />
          </div>
          
          {/* Chatbot Button */}
          <ChatBotButton />
        </div>
      </MobileShell>
  );
}
