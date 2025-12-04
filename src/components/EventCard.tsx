import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Event } from '../api/events';
import { Calendar, Clock, MapPin } from 'lucide-react';

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const navigate = useNavigate();
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const months = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 
                    'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    const month = months[date.getMonth()];
    return `${dayName}, ${day} ${month}`;
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Kultura': return 'bg-magenta text-white';
      case 'Warsztat': return 'bg-yellow text-dark';
      case 'Spotkanie': return 'bg-primary text-white';
      default: return 'bg-light-gray text-dark';
    }
  };

  return (
    <div 
      className="bg-white rounded-2xl shadow-sm p-4 mb-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/calendar/${event.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-heading text-dark text-base flex-1">
          {event.title}
        </h3>
        <span className={`font-body text-xs px-2 py-1 rounded-full ${getTypeColor(event.type)}`}>
          {event.type}
        </span>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-500" />
          <span className="font-body text-sm text-gray-700">
            {formatDate(event.date)}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="font-body text-sm text-gray-700">
            {event.time}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-gray-500" />
          <span className="font-body text-sm text-gray-700">
            {event.location}
          </span>
        </div>
      </div>
    </div>
  );
}

