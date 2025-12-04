import React, { useEffect, useState } from 'react';
import MobileShell from '../components/MobileShell';
import PlaceCard from '../components/PlaceCard';
import BottomTabs from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import { getPlaces } from '../api/places';
import type { Place } from '../api/places';
import { useNavigate } from 'react-router-dom';
import ChatBotButton from '../components/ChatBotButton';

export default function PlacesPage() {
  const navigate = useNavigate();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('places');

  useEffect(() => {
    void loadPlaces();
  }, []);

  const loadPlaces = async () => {
    try {
      const data = await getPlaces();
      setPlaces(data);
    } catch (error) {
      console.error('Failed to load places:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);

    if (tab === 'food') {
      navigate('/food');
    } else if (tab === 'calendar') {
      navigate('/calendar');
    } else if (tab === 'startups') {
      navigate('/startups');
    }
    // 'places' zostaje na tej stronie
  };

  return (
      <MobileShell>
        <div className="flex-1 flex flex-col overflow-hidden bg-[#f6f7fb] relative">
          {/* Header */}
          <div className="px-6 pt-12 pb-4">
            <h1 className="font-heading text-dark text-2xl mb-1">Przestrzenie do nauki</h1>
            <p className="font-body text-sm text-gray-600">
              Odkryj idealne lokalizacje do efektywnej pracy grupowej lub samodzielnej nauki.
            </p>
          </div>

          {/* Lista kart */}
          <div className="flex-1 overflow-y-auto px-4 pb-2">
            {loading ? (
                <div className="flex items-center justify-center h-64">
                  <p className="font-body text-gray-500">Ładowanie...</p>
                </div>
            ) : places.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                  <p className="font-body text-gray-500">Brak miejsc</p>
                </div>
            ) : (
                places.map((place) => <PlaceCard key={place.id} place={place} />)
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
