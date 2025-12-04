import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Place } from '../api/places';
import { Wifi, Utensils, Users, Zap } from 'lucide-react';

interface PlaceCardProps {
  place: Place;
}

export default function PlaceCard({ place }: PlaceCardProps) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/places/${place.id}`);
  };

  const handleMapClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    if (place.mapUrl) {
      window.open(place.mapUrl, '_blank');
    }
  };

  return (
      <div
          // ZMIANA: p-3, gap-3, rounded-2xl (spójnie z FoodCard)
          className="bg-white rounded-2xl shadow-sm flex items-center gap-3 p-3 mb-3 cursor-pointer hover:shadow-md transition-shadow"
          onClick={handleCardClick}
      >
        {/* LEWO: zdjęcie - ZMIANA: 72px */}
        <div className="w-[72px] h-[72px] flex-shrink-0 overflow-hidden rounded-2xl">
          <img
              src={place.imageUrl}
              alt={place.name}
              className="w-full h-full object-cover"
          />
        </div>

        {/* ŚRODEK: tekst + ikonki */}
        {/* ZMIANA: justify-center, gap-1 */}
        <div className="flex-1 flex flex-col justify-center gap-1">
          <div>
            <h3 className="font-semibold text-base text-gray-900 leading-snug">
              {place.name}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">{place.address}</p>
            <p
                className={`text-xs font-semibold mt-0.5 ${
                    place.isOpenNow ? 'text-green-600' : 'text-red-500'
                }`}
            >
              {place.isOpenNow ? 'Otwarte teraz' : 'Zamknięte'}
            </p>
          </div>

          {/* ZMIANA: gap-2 (mniejsze odstępy między ikonami), mt-0.5 */}
          <div className="flex items-center gap-2 mt-0.5 text-sky-500">
            {place.hasWifi && <Wifi className="w-4 h-4" />}
            {place.hasFood && <Utensils className="w-4 h-4" />}
            {place.hasPeople && <Users className="w-4 h-4" />}
            {place.hasPlug && <Zap className="w-4 h-4" />}
          </div>
        </div>

        {/* PRAWO: przycisk „Mapa” */}
        <div className="flex-shrink-0">
          <button
              onClick={handleMapClick}
              // ZMIANA: mniejszy padding i mniejszy tekst
              className="bg-primary text-white px-3 py-1.5 rounded-full text-xs font-medium shadow-sm hover:opacity-90 transition-opacity"
          >
            Mapa
          </button>
        </div>
      </div>
  );
}