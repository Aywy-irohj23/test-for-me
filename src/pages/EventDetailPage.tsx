import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import { getEventDetails, reserveEvent } from '../api/events';
import { ArrowLeft, Calendar, Clock, MapPin, Users, Mail, CheckCircle } from 'lucide-react';
import BottomTabs from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import SuccessNotification from '../components/SuccessNotification';
import { tempRecords } from '../lib/tempRecords';

type EventDetails = {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  type: string;
  description: string;
  images: string[];
  organizer: string;
  contact: string;
  maxParticipants: number;
  currentParticipants: number;
  price: string;
  requirements: string;
};

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReservation, setShowReservation] = useState(false);
  const [participants, setParticipants] = useState(1);
  const [activeTab, setActiveTab] = useState<Tab>('calendar');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState({ title: '', message: '' });
  const [currentReservation, setCurrentReservation] = useState<{ reservationId: string; participants: number } | null>(null);

  useEffect(() => {
    if (id) {
      loadEvent();
      // Sprawdź czy jest rezerwacja dla tego wydarzenia
      const reservations = tempRecords.getReservations();
      const reservation = reservations.find(r => r.eventId === parseInt(id));
      if (reservation) {
        setCurrentReservation({
          reservationId: reservation.id,
          participants: reservation.participants
        });
      }
    }
  }, [id]);

  const loadEvent = async () => {
    try {
      const data = await getEventDetails(parseInt(id!));
      setEvent(data);
    } catch (error) {
      console.error('Failed to load event:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleReserve = async () => {
    if (!event) return;

    if (participants > (event.maxParticipants - event.currentParticipants)) {
      alert(`Dostępne tylko ${event.maxParticipants - event.currentParticipants} miejsc`);
      return;
    }

    try {
      const result = await reserveEvent(parseInt(id!), { participants });
      
      // Dodaj do tymczasowych rezerwacji
      tempRecords.addReservation({
        eventId: parseInt(id!),
        eventTitle: event.title,
        date: event.date,
        time: event.time,
        participants
      });
      
      // Ustaw aktualną rezerwację
      setCurrentReservation({
        reservationId: result.reservationId,
        participants
      });
      
      setSuccessData({
        title: 'Rezerwacja potwierdzona!',
        message: `ID: ${result.reservationId} • Uczestnicy: ${participants}`
      });
      setShowSuccess(true);
      setShowReservation(false);
    } catch (error) {
      console.error('Reservation failed:', error);
      alert('Błąd rezerwacji');
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'places') navigate('/places');
    else if (tab === 'food') navigate('/food');
    else if (tab === 'calendar') navigate('/calendar');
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

  if (!event) {
    return (
      <MobileShell>
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-gray-500">Wydarzenie nie znalezione</p>
        </div>
      </MobileShell>
    );
  }

  const availableSpots = event.maxParticipants - event.currentParticipants;

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/calendar')}
            className="p-2 hover:bg-light-gray rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-dark" />
          </button>
          <h1 className="font-heading text-dark text-xl flex-1">Szczegóły</h1>
        </div>

        <div className="flex-1 overflow-y-auto pb-32">
          {/* Image gallery */}
          <div className="px-6 mb-6">
            <div className="relative h-64 rounded-2xl overflow-hidden">
              <img
                src={event.images[0]}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
            {event.images.length > 1 && (
              <div className="flex gap-2 mt-2">
                {event.images.slice(1, 3).map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${event.title} ${idx + 2}`}
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info section */}
          <div className="px-6 mb-6">
            <div className="flex items-start justify-between mb-3">
              <h2 className="font-heading text-dark text-2xl flex-1">{event.title}</h2>
              <span className={`font-body text-xs px-2 py-1 rounded-full ${getTypeColor(event.type)}`}>
                {event.type}
              </span>
            </div>

            <p className="font-body text-sm text-gray-700 mb-4">{event.description}</p>

            {/* Event details */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="font-body text-sm text-gray-700">{formatDate(event.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="font-body text-sm text-gray-700">{event.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="font-body text-sm text-gray-700">{event.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="font-body text-sm text-gray-700">
                  {event.currentParticipants}/{event.maxParticipants} uczestników
                  {availableSpots > 0 && (
                    <span className="text-green-600 ml-2">({availableSpots} dostępnych)</span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-body text-sm font-medium text-dark">Cena:</span>
                <span className="font-body text-sm text-gray-700">{event.price}</span>
              </div>
            </div>

            {/* Organizer info */}
            <div className="bg-light-gray rounded-xl p-4 mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">Organizator</p>
              <p className="font-body text-sm text-gray-700 mb-1">{event.organizer}</p>
              <div className="flex items-center gap-2">
                <Mail className="w-3 h-3 text-gray-500" />
                <p className="font-body text-xs text-gray-600">{event.contact}</p>
              </div>
            </div>

            {/* Extended Description */}
            <div className="bg-light-gray rounded-xl p-4 mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">O wydarzeniu</p>
              <p className="font-body text-xs text-gray-600 mb-2">
                {event.type === 'Kultura' 
                  ? 'To wyjątkowe wydarzenie kulturalne łączy w sobie różne formy sztuki i rozrywki. Zapraszamy wszystkich miłośników kultury do wspólnego spędzenia czasu w inspirującej atmosferze.'
                  : event.type === 'Warsztat'
                  ? 'Warsztaty oferują praktyczną naukę w przyjaznej atmosferze. Uczestnicy będą mieli okazję zdobyć nowe umiejętności pod okiem doświadczonych instruktorów.'
                  : event.type === 'Spotkanie'
                  ? 'Spotkanie to doskonała okazja do wymiany poglądów, dyskusji i budowania społeczności. Wszystkie głosy są mile widziane.'
                  : 'To wydarzenie oferuje unikalne doświadczenie dla całej społeczności. Zapraszamy do aktywnego udziału i wspólnego tworzenia niezapomnianych wspomnień.'
                }
              </p>
              <p className="font-body text-xs text-gray-600">
                Wydarzenie jest otwarte dla wszystkich zainteresowanych. Nie wymagamy wcześniejszego doświadczenia ani
                specjalnych umiejętności. Wystarczy chęć do udziału i pozytywna energia!
              </p>
            </div>

            {/* Program */}
            <div className="mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">Program wydarzenia</p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-body text-xs text-primary font-medium mt-1">18:00</span>
                  <div>
                    <p className="font-body text-xs font-medium text-dark">Rozpoczęcie</p>
                    <p className="font-body text-xs text-gray-600">Powitanie uczestników</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-body text-xs text-primary font-medium mt-1">18:30</span>
                  <div>
                    <p className="font-body text-xs font-medium text-dark">Główna część</p>
                    <p className="font-body text-xs text-gray-600">Prezentacje i występy</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-body text-xs text-primary font-medium mt-1">20:00</span>
                  <div>
                    <p className="font-body text-xs font-medium text-dark">Zakończenie</p>
                    <p className="font-body text-xs text-gray-600">Networking i poczęstunek</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Requirements */}
            {event.requirements && (
              <div className="mb-4">
                <p className="font-body text-sm font-medium text-dark mb-1">Wymagania</p>
                <p className="font-body text-xs text-gray-600 mb-2">{event.requirements}</p>
                <ul className="space-y-1">
                  <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Brak wymagań wstępnych</span>
                  </li>
                  <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Wszystkie materiały zapewnione</span>
                  </li>
                  <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Możliwość udziału online</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Reservation modal */}
        {showReservation && (
          <div className="absolute inset-0 bg-transparent backdrop-blur-[2px] flex items-end z-50 rounded-[32px]">
            <div className="bg-white rounded-t-3xl w-full p-6 border-t-2 border-dark/20">
              <h3 className="font-heading text-dark text-xl mb-4">Rezerwacja miejsc</h3>
              <div className="mb-6">
                <label className="font-body text-sm text-dark mb-1 block">Liczba uczestników</label>
                <input
                  type="number"
                  min="1"
                  max={availableSpots}
                  value={participants}
                  onChange={(e) => setParticipants(parseInt(e.target.value) || 1)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                />
                <p className="font-body text-xs text-gray-500 mt-1">
                  Dostępne miejsca: {availableSpots}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowReservation(false)}
                  className="flex-1 bg-light-gray text-dark py-3 px-6 rounded-full font-body font-medium"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleReserve}
                  disabled={participants > availableSpots || participants < 1}
                  className="flex-1 bg-primary text-white py-3 px-6 rounded-full font-body font-medium hover:opacity-90 disabled:opacity-50"
                >
                  Zarezerwuj
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Fixed bottom bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-light-gray">
          <div className="px-6 py-4">
            {currentReservation ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-body text-sm font-medium text-green-800">Wydarzenie zarezerwowane</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <span className="font-body text-green-700">ID: {currentReservation.reservationId}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-green-600" />
                    <span className="font-body text-green-700">Uczestnicy: {currentReservation.participants}</span>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowReservation(true)}
                disabled={availableSpots === 0}
                className="w-full bg-primary text-white py-3 px-6 rounded-full font-body text-base font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {availableSpots > 0 ? 'Zarezerwuj miejsce' : 'Brak dostępnych miejsc'}
              </button>
            )}
          </div>
          <BottomTabs activeTab={activeTab} onTabChange={handleTabChange} />
        </div>

        {/* Success Notification */}
        <SuccessNotification
          show={showSuccess}
          onClose={() => setShowSuccess(false)}
          title={successData.title}
          message={successData.message}
          type="event"
        />
      </div>
    </MobileShell>
  );
}

