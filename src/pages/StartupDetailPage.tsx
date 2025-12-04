import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import { getStartupDetails, joinStartup } from '../api/startups';
import type { Startup } from '../api/startups';
import BottomTabs from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import { ArrowLeft, Users, Mail, MapPin, Clock, DollarSign, CheckCircle } from 'lucide-react';
import SuccessNotification from '../components/SuccessNotification';
import { tempRecords } from '../lib/tempRecords';

export default function StartupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [loading, setLoading] = useState(true);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>('startups');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState({ title: '', message: '' });
  const [isJoined, setIsJoined] = useState(false);

  useEffect(() => {
    if (id) {
      loadStartup();
      // Sprawdź czy jest dołączenie do tego zespołu
      setIsJoined(tempRecords.isJoined(parseInt(id)));
    }
  }, [id]);

  const loadStartup = async () => {
    try {
      const data = await getStartupDetails(parseInt(id!));
      setStartup(data);
    } catch (error) {
      console.error('Failed to load startup:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!startup) return;

    if (startup.members >= startup.maxMembers) {
      alert('Brak dostępnych miejsc');
      return;
    }

    try {
      const result = await joinStartup(startup.id);
      
      // Oznacz jako dołączony
      tempRecords.addJoinedStartup(startup.id);
      setIsJoined(true);
      
      setSuccessData({
        title: 'Dołączyłeś do zespołu!',
        message: `Jesteś teraz członkiem ${startup.title}`
      });
      setShowSuccess(true);
      loadStartup();
    } catch (error: any) {
      console.error('Failed to join:', error);
      alert(error.message || 'Błąd dołączania');
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'places') navigate('/places');
    else if (tab === 'food') navigate('/food');
    else if (tab === 'calendar') navigate('/calendar');
    else if (tab === 'startups') navigate('/startups');
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'startup': return 'Startup';
      case 'hackaton': return 'Hackaton';
      case 'zespół': return 'Zespół';
      case 'wolontariat': return 'Wolontariat';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'startup': return 'bg-primary text-white';
      case 'hackaton': return 'bg-magenta text-white';
      case 'zespół': return 'bg-yellow text-dark';
      case 'wolontariat': return 'bg-green-500 text-white';
      default: return 'bg-light-gray text-dark';
    }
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

  if (!startup) {
    return (
      <MobileShell>
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-gray-500">Ogłoszenie nie znalezione</p>
        </div>
      </MobileShell>
    );
  }

  const availableSpots = startup.maxMembers - startup.members;

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/startups')}
            className="p-2 hover:bg-light-gray rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-dark" />
          </button>
          <h1 className="font-heading text-dark text-xl flex-1">Szczegóły</h1>
        </div>

        <div className="flex-1 overflow-y-auto pb-32">
          {/* Image gallery */}
          {startup.images && startup.images.length > 0 && (
            <div className="px-6 mb-6">
              <div className="relative h-64 rounded-2xl overflow-hidden bg-light-gray">
                <img
                  src={startup.images[mainImageIndex]}
                  alt={startup.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {startup.images.length > 1 && (
                <div className="flex gap-2 mt-2">
                  {startup.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setMainImageIndex(idx)}
                      className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        mainImageIndex === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${startup.title} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Info section */}
          <div className="px-6 mb-6">
            <div className="flex items-start justify-between mb-3">
              <h2 className="font-heading text-dark text-2xl flex-1">{startup.title}</h2>
              <span className={`font-body text-xs px-2 py-1 rounded-full ${getTypeColor(startup.type)}`}>
                {getTypeLabel(startup.type)}
              </span>
            </div>

            <p className="font-body text-sm text-gray-700 mb-4">{startup.description}</p>

            {/* Details */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="font-body text-sm text-gray-700">
                  {startup.members}/{startup.maxMembers} członków
                  {availableSpots > 0 && (
                    <span className="text-green-600 ml-2">({availableSpots} dostępnych)</span>
                  )}
                </span>
              </div>
              {startup.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="font-body text-sm text-gray-700">{startup.location}</span>
                </div>
              )}
              {startup.duration && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="font-body text-sm text-gray-700">{startup.duration}</span>
                </div>
              )}
              {startup.compensation && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-500" />
                  <span className="font-body text-sm text-gray-700">{startup.compensation}</span>
                </div>
              )}
              {startup.contact && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span className="font-body text-sm text-gray-700">{startup.contact}</span>
                </div>
              )}
            </div>

            {/* Skills */}
            {startup.skills.length > 0 && (
              <div className="mb-4">
                <p className="font-body text-sm font-medium text-dark mb-2">Wymagane umiejętności</p>
                <div className="flex flex-wrap gap-2">
                  {startup.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-light-gray text-dark px-3 py-1 rounded-full font-body text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Extended Description */}
            <div className="bg-light-gray rounded-xl p-4 mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">O projekcie</p>
              <p className="font-body text-xs text-gray-600 mb-2">
                {startup.type === 'wolontariat' 
                  ? 'To ogłoszenie wolontariatu oferuje możliwość zaangażowania się w ważną inicjatywę społeczną. Jako wolontariusz będziesz miał okazję zdobyć cenne doświadczenie, rozwinąć swoje umiejętności i przyczynić się do pozytywnych zmian w społeczności.'
                  : startup.type === 'hackaton'
                  ? 'Hackathon to intensywne wydarzenie programistyczne, podczas którego zespoły pracują nad innowacyjnymi rozwiązaniami. To doskonała okazja do nauki, networking i rywalizacji o atrakcyjne nagrody.'
                  : startup.type === 'zespół'
                  ? 'Dołączając do tego zespołu, będziesz pracować nad wspólnym projektem z pasjonatami technologii. Oferujemy możliwość rozwoju zawodowego, nauki nowych technologii i budowania portfolio projektów.'
                  : 'Startup oferuje unikalną możliwość pracy nad innowacyjnym projektem od podstaw. Będziesz częścią dynamicznego zespołu, który kształtuje przyszłość technologii. Oferujemy elastyczne warunki pracy i możliwość realnego wpływu na rozwój produktu.'
                }
              </p>
              <p className="font-body text-xs text-gray-600">
                {startup.type === 'wolontariat'
                  ? 'Wymagamy zaangażowania i chęci pomocy. Wszystkie niezbędne szkolenia zostaną zapewnione. Czas pracy jest elastyczny i dostosowany do Twoich możliwości.'
                  : 'Oferujemy wsparcie mentora, dostęp do narzędzi deweloperskich i możliwość pracy w zespole z doświadczonymi profesjonalistami. Projekt jest idealny dla osób chcących rozwijać swoje umiejętności praktyczne.'
                }
              </p>
            </div>

            {/* Requirements */}
            <div className="mb-4">
              <p className="font-body text-sm font-medium text-dark mb-2">Wymagania</p>
              <ul className="space-y-1">
                <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Zaangażowanie i chęć do nauki</span>
                </li>
                <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Dostępność na regularne spotkania zespołu</span>
                </li>
                <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Podstawowa znajomość wymaganych technologii</span>
                </li>
                {startup.type === 'wolontariat' && (
                  <li className="font-body text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Empatia i cierpliwość w pracy z ludźmi</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Fixed bottom bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-light-gray">
          <div className="px-6 py-4">
            {isJoined ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-body text-sm font-medium text-green-800">Dołączono do zespołu</span>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-green-600" />
                    <span className="font-body text-green-700">Jesteś członkiem {startup?.title}</span>
                  </div>
                  <div className="font-body text-xs text-green-600 mt-2">
                    Kontakt: {startup?.contact}
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={handleJoin}
                disabled={availableSpots === 0}
                className="w-full bg-primary text-white py-3 px-6 rounded-full font-body text-base font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {availableSpots > 0 ? 'Dołącz do zespołu' : 'Brak dostępnych miejsc'}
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
          type="join"
        />
      </div>
    </MobileShell>
  );
}

