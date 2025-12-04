import { useEffect, useState } from 'react';
import MobileShell from '../components/MobileShell';
import EventCard from '../components/EventCard';
import BottomTabs from '../components/BottomTabs';
import { getEvents, createEvent } from '../api/events';
import type { Event } from '../api/events';
import type { Tab } from '../components/BottomTabs';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, Clock, Users } from 'lucide-react';
import SuccessNotification from '../components/SuccessNotification';
import { tempRecords } from '../lib/tempRecords';
import ChatBotButton from '../components/ChatBotButton';

export default function CalendarPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [localEvents, setLocalEvents] = useState<Event[]>([]); // Tymczasowe wydarzenia (do reload)
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('calendar');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    type: 'Wydarzenie',
    description: ''
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState({ title: '', message: '' });

  useEffect(() => {
    loadEvents();
    // Odśwież co sekundę, aby pokazać nowe rezerwacje
    const interval = setInterval(() => {
      // Force re-render to show temp records
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadEvents = async () => {
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.date || !newEvent.time) {
      alert('Proszę wypełnić wszystkie wymagane pola');
      return;
    }

    try {
      await createEvent(newEvent);
      // Dodaj do lokalnych wydarzeń (tymczasowe, zniknie po reload)
      const localEvent: Event = {
        id: Date.now(), // Tymczasowe ID
        title: newEvent.title,
        date: newEvent.date,
        time: newEvent.time,
        location: newEvent.location || 'Do ustalenia',
        type: newEvent.type
      };
      setLocalEvents(prev => [localEvent, ...prev]);
      
      setSuccessData({
        title: 'Wydarzenie utworzone!',
        message: `${newEvent.title} zostało dodane do kalendarza`
      });
      setShowSuccess(true);
      setShowCreateModal(false);
      setNewEvent({
        title: '',
        date: '',
        time: '',
        location: '',
        type: 'Wydarzenie',
        description: ''
      });
      loadEvents();
    } catch (error) {
      console.error('Failed to create event:', error);
      alert('Błąd tworzenia wydarzenia');
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'places') {
      navigate('/places');
    } else if (tab === 'food') {
      navigate('/food');
    } else if (tab === 'startups') {
      navigate('/startups');
    }
  };

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col overflow-hidden bg-[#f6f7fb] relative">
        {/* Header */}
        <div className="px-6 pt-12 pb-6 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-dark text-2xl mb-2">
              Kalendarz
            </h1>
            <p className="font-body text-black text-sm text-gray-600">
              Nadchodzące wydarzenia
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-primary text-white p-3 rounded-full hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Events list */}
        <div className="flex-1 overflow-y-auto px-6 pb-2">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <p className="font-body text-gray-500">Ładowanie...</p>
            </div>
          ) : events.length === 0 && localEvents.length === 0 && tempRecords.getBookings().length === 0 && tempRecords.getReservations().length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="font-body text-gray-500">Brak wydarzeń</p>
            </div>
          ) : (
            <>
              {/* Moje rezerwacje miejsc (tymczasowe) */}
              {tempRecords.getBookings().length > 0 && (
                <div className="mb-4">
                  <p className="font-body text-sm font-medium text-dark mb-3 px-2">Moje rezerwacje miejsc</p>
                  {tempRecords.getBookings().map((booking) => (
                    <div key={booking.id} className="bg-white rounded-2xl shadow-sm p-4 mb-4 relative">
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-body">
                        Rezerwacja
                      </div>
                      <h3 className="font-heading text-dark text-base mb-2 pr-20">{booking.placeName}</h3>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="font-body text-sm text-gray-700">{booking.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="font-body text-sm text-gray-700">{booking.time} ({booking.duration}h)</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Moje rezerwacje wydarzeń (tymczasowe) */}
              {tempRecords.getReservations().length > 0 && (
                <div className="mb-4">
                  <p className="font-body text-sm font-medium text-dark mb-3 px-2">Moje rezerwacje wydarzeń</p>
                  {tempRecords.getReservations().map((reservation) => (
                    <div key={reservation.id} className="bg-white rounded-2xl shadow-sm p-4 mb-4 relative">
                      <div className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-1 rounded-full font-body">
                        Zarezerwowano
                      </div>
                      <h3 className="font-heading text-dark text-base mb-2 pr-20">{reservation.eventTitle}</h3>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="font-body text-sm text-gray-700">{reservation.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="font-body text-sm text-gray-700">{reservation.time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span className="font-body text-sm text-gray-700">{reservation.participants} uczestników</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Lokalne wydarzenia (tymczasowe) */}
              {localEvents.length > 0 && (
                <div className="mb-4">
                  <p className="font-body text-sm font-medium text-dark mb-3 px-2">Moje wydarzenia</p>
                  {localEvents.map((event) => (
                    <div key={event.id} className="relative">
                      <EventCard event={event} />
                      <div className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-1 rounded-full font-body">
                        Nowe
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Wydarzenia z API */}
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </>
          )}
        </div>

        {/* Create Event Modal */}
        {showCreateModal && (
          <div className="absolute inset-0 bg-transparent backdrop-blur-[2px] flex items-end z-50 rounded-[32px]">
            <div className="bg-white rounded-t-3xl w-full p-6 max-h-[80vh] overflow-y-auto border-t-2 border-dark/20">
              <h3 className="font-heading text-dark text-xl mb-4">Dodaj wydarzenie</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Tytuł *</label>
                  <input
                    type="text"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    placeholder="Nazwa wydarzenia"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Data *</label>
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Godzina *</label>
                  <input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Lokalizacja</label>
                  <input
                    type="text"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    placeholder="Gdzie odbywa się wydarzenie?"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Typ</label>
                  <select
                    value={newEvent.type}
                    onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                  >
                    <option value="Wydarzenie">Wydarzenie</option>
                    <option value="Kultura">Kultura</option>
                    <option value="Warsztat">Warsztat</option>
                    <option value="Spotkanie">Spotkanie</option>
                  </select>
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Opis</label>
                  <textarea
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    rows={3}
                    placeholder="Dodatkowe informacje..."
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-light-gray text-dark py-3 px-6 rounded-full font-body font-medium"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleCreateEvent}
                  className="flex-1 bg-primary text-white py-3 px-6 rounded-full font-body font-medium hover:opacity-90"
                >
                  Utwórz
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Notification */}
        <SuccessNotification
          show={showSuccess}
          onClose={() => setShowSuccess(false)}
          title={successData.title}
          message={successData.message}
          type="event"
        />

        {/* Bottom tabs */}
        <div className="px-4 pb-6">
          <BottomTabs activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
        
        {/* Chatbot Button */}
        <ChatBotButton />
      </div>
    </MobileShell>
  );
}

