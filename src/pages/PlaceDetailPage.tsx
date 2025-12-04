import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import { getPlaceDetails, bookPlace } from '../api/places';
import { ArrowLeft, Wifi, Utensils, Users, Zap, MapPin, Clock, CheckCircle } from 'lucide-react';
import BottomTabs from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import SuccessNotification from '../components/SuccessNotification';
import { tempRecords } from '../lib/tempRecords';

type PlaceDetails = {
  id: number;
  name: string;
  address: string;
  description: string;
  images: string[];
  hours: string;
  capacity: number;
  amenities: {
    wifi: boolean;
    food: boolean;
    people: boolean;
    plug: boolean;
    parking: boolean;
    accessibility: boolean;
  };
  reviews: Array<{ author: string; rating: number; comment: string }>;
  isOpenNow: boolean;
  mapUrl: string;
};

export default function PlaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [place, setPlace] = useState<PlaceDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingDuration, setBookingDuration] = useState('2');
  const [activeTab, setActiveTab] = useState<Tab>('places');
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState({ title: '', message: '' });
  const [currentBooking, setCurrentBooking] = useState<{ date: string; time: string; duration: number } | null>(null);

  useEffect(() => {
    if (id) {
      loadPlace();
      // Sprawdź czy jest rezerwacja dla tego miejsca
      const bookings = tempRecords.getBookings();
      const booking = bookings.find(b => b.placeId === parseInt(id));
      if (booking) {
        setCurrentBooking({
          date: booking.date,
          time: booking.time,
          duration: booking.duration
        });
      }
    }
  }, [id]);

  const loadPlace = async () => {
    try {
      const data = await getPlaceDetails(parseInt(id!));
      setPlace(data);
    } catch (error) {
      console.error('Failed to load place:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async () => {
    if (!bookingDate || !bookingTime) {
      alert('Proszę wypełnić wszystkie pola');
      return;
    }

    try {
      const result = await bookPlace(parseInt(id!), {
        date: bookingDate,
        time: bookingTime,
        duration: parseInt(bookingDuration)
      });
      
      // Dodaj do tymczasowych rezerwacji (do wyświetlenia w kalendarzu)
      tempRecords.addBooking({
        placeId: parseInt(id!),
        placeName: place.name,
        date: bookingDate,
        time: bookingTime,
        duration: parseInt(bookingDuration)
      });
      
      // Ustaw aktualną rezerwację
      setCurrentBooking({
        date: bookingDate,
        time: bookingTime,
        duration: parseInt(bookingDuration)
      });
      
      setSuccessData({
        title: 'Rezerwacja potwierdzona!',
        message: `Miejsce zarezerwowane na ${bookingDate} o ${bookingTime}`
      });
      setShowSuccess(true);
      setShowBooking(false);
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Błąd rezerwacji');
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'food') navigate('/food');
    else if (tab === 'calendar') navigate('/calendar');
    else if (tab === 'places') navigate('/places');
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

  if (!place) {
    return (
      <MobileShell>
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-gray-500">Miejsce nie znalezione</p>
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header with back button */}
        <div className="px-6 pt-12 pb-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/places')}
            className="p-2 hover:bg-light-gray rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-dark" />
          </button>
          <h1 className="font-heading text-dark text-xl flex-1">Szczegóły</h1>
        </div>

        <div className="flex-1 overflow-y-auto pb-20">
          {/* Image gallery */}
          <div className="px-6 mb-6">
            <div className="relative h-64 rounded-2xl overflow-hidden bg-light-gray">
              <img
                src={place.images[mainImageIndex]}
                alt={place.name}
                className="w-full h-full object-cover"
              />
            </div>
            {place.images.length > 1 && (
              <div className="flex gap-2 mt-2">
                {place.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setMainImageIndex(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      mainImageIndex === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${place.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info section */}
          <div className="px-6 mb-6">
            <h2 className="font-heading text-dark text-2xl mb-2">{place.name}</h2>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-gray-500" />
              <p className="font-body text-sm text-gray-600">{place.address}</p>
            </div>
            <p className="font-body text-sm text-gray-700 mb-4">{place.description}</p>

            {/* Status */}
            <div className={`inline-block px-3 py-1 rounded-full font-body text-sm mb-4 ${
              place.isOpenNow
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {place.isOpenNow ? 'Otwarte teraz' : 'Zamknięte'}
            </div>

            {/* Amenities */}
            <div className="flex flex-wrap gap-3 mb-4">
              {place.amenities.wifi && (
                <div className="flex items-center gap-1">
                  <Wifi className="w-4 h-4 text-dark" />
                  <span className="font-body text-xs text-gray-600">WiFi</span>
                </div>
              )}
              {place.amenities.food && (
                <div className="flex items-center gap-1">
                  <Utensils className="w-4 h-4 text-dark" />
                  <span className="font-body text-xs text-gray-600">Jedzenie</span>
                </div>
              )}
              {place.amenities.people && (
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4 text-dark" />
                  <span className="font-body text-xs text-gray-600">Ludzie</span>
                </div>
              )}
              {place.amenities.plug && (
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4 text-dark" />
                  <span className="font-body text-xs text-gray-600">Gniazdka</span>
                </div>
              )}
            </div>

            {/* Hours */}
            <div className="flex items-start gap-2 mb-4">
              <Clock className="w-4 h-4 text-gray-500 mt-1" />
              <div>
                <p className="font-body text-sm font-medium text-dark mb-1">Godziny otwarcia</p>
                <p className="font-body text-sm text-gray-600">{place.hours}</p>
              </div>
            </div>

            {/* Capacity */}
            <div className="mb-4">
              <p className="font-body text-sm font-medium text-dark mb-1">Pojemność</p>
              <p className="font-body text-sm text-gray-600">{place.capacity} miejsc</p>
            </div>

            {/* Additional Info */}
            <div className="bg-light-gray rounded-xl p-4 mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">Dodatkowe informacje</p>
              <p className="font-body text-xs text-gray-600 mb-2">
                To miejsce oferuje idealne warunki do pracy i nauki. Przestronne pomieszczenia z naturalnym światłem,
                wygodne miejsca siedzące i cicha atmosfera sprzyjająca koncentracji.
              </p>
              <p className="font-body text-xs text-gray-600">
                Dostępne są również pokoje do pracy grupowej oraz przestrzeń do relaksu. Wszystkie miejsca wyposażone
                są w gniazdka elektryczne i dostęp do szybkiego internetu.
              </p>
            </div>

            {/* Reviews */}
            {place.reviews.length > 0 && (
              <div className="mb-4">
                <p className="font-heading text-dark text-lg mb-2">Opinie użytkowników</p>
                {place.reviews.map((review, idx) => (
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
                    <p className="font-body text-sm font-medium text-dark">Katarzyna W.</p>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < 5 ? 'text-yellow' : 'text-gray-300'}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className="font-body text-xs text-gray-600">
                    Idealne miejsce do nauki. Cicho, przytulnie i zawsze dostępne miejsca. Polecam!
                  </p>
                </div>
              </div>
            )}

            {/* Map button */}
            <button
              onClick={() => window.open(place.mapUrl, '_blank')}
              className="w-full bg-primary text-white py-3 px-6 rounded-full font-body text-base font-medium mb-4 hover:opacity-90 transition-opacity"
            >
              Otwórz mapę
            </button>
          </div>
        </div>

        {/* Booking modal */}
        {showBooking && (
          <div className="absolute inset-0 bg-transparent backdrop-blur-[2px] flex items-end z-50 rounded-[32px]">
            <div className="bg-white rounded-t-3xl w-full p-6 max-h-[80vh] overflow-y-auto border-t-2 border-dark/20">
              <h3 className="font-heading text-dark text-xl mb-4">Rezerwacja miejsca</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Data</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Godzina</label>
                  <input
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Czas trwania (godziny)</label>
                  <select
                    value={bookingDuration}
                    onChange={(e) => setBookingDuration(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                  >
                    <option value="1">1 godzina</option>
                    <option value="2">2 godziny</option>
                    <option value="3">3 godziny</option>
                    <option value="4">4 godziny</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBooking(false)}
                  className="flex-1 bg-light-gray text-dark py-3 px-6 rounded-full font-body font-medium"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleBook}
                  className="flex-1 bg-primary text-white py-3 px-6 rounded-full font-body font-medium hover:opacity-90"
                >
                  Rezerwuj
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
          type="booking"
        />

        {/* Fixed bottom bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-light-gray">
          <div className="px-6 py-4">
            {currentBooking ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-body text-sm font-medium text-green-800">Miejsce zarezerwowane</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-green-600" />
                    <span className="font-body text-green-700">{currentBooking.date} o {currentBooking.time}</span>
                  </div>
                  <div className="font-body text-xs text-green-600">
                    Czas trwania: {currentBooking.duration} {currentBooking.duration === 1 ? 'godzina' : 'godziny'}
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowBooking(true)}
                className="w-full bg-primary text-white py-3 px-6 rounded-full font-body text-base font-medium hover:opacity-90 transition-opacity"
              >
                Zarezerwuj miejsce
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
          type="booking"
        />
      </div>
    </MobileShell>
  );
}

