import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { FoodItem } from '../api/food';

interface FoodCardProps {
  food: FoodItem;
}

export default function FoodCard({ food }: FoodCardProps) {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/food/${food.id}`);
  };

  const handleMapClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    if (food.mapUrl) {
      window.open(food.mapUrl, '_blank');
    }
  };

  return (
      <div
          // IDENTYCZNE style kontenera jak w PlaceCard (p-3, gap-3, items-center)
          className="bg-white rounded-2xl shadow-sm flex items-center gap-3 p-3 mb-3 cursor-pointer hover:shadow-md transition-shadow"
          onClick={handleCardClick}
      >
        {/* LEWO: zdjęcie - 72px (identyczne jak w PlaceCard) */}
        <div className="w-[72px] h-[72px] flex-shrink-0 overflow-hidden rounded-2xl">
          <img
              src={food.imageUrl}
              alt={food.name}
              className="w-full h-full object-cover object-center"
          />
        </div>

        {/* ŚRODEK: treść - układ identyczny jak w PlaceCard */}
        <div className="flex-1 flex flex-col justify-center gap-1">
          <div>
            <h3 className="font-semibold text-base text-gray-900 leading-snug">
              {food.name}
            </h3>
            <p className="text-xs text-gray-500 mt-0.05">{food.address}</p>
            <p
                className={`text-xs font-semibold mt-0.05 ${
                    food.isOpenNow ? 'text-green-600' : 'text-red-500'
                }`}
            >
              {food.isOpenNow ? 'Otwarte teraz' : 'Zamknięte'}
            </p>
          </div>

          {/* Badge w tym samym miejscu (0.5) gdzie ikonki w PlaceCard */}
          <div className="mt-0.005">
          <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-semibold">
            {food.priceRange}
          </span>
          </div>
        </div>

        {/* PRAWO: przycisk - identyczny kontener i style przycisku */}
        <div className="flex-shrink-0">
          <button
              onClick={handleMapClick}
              className="bg-primary text-white px-3 py-1.5 rounded-full text-xs font-medium shadow-sm hover:opacity-90 transition-opacity"
          >
            Mapa
          </button>
        </div>
      </div>
  );
}