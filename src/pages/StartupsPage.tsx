import React, { useEffect, useState } from 'react';
import MobileShell from '../components/MobileShell';
import BottomTabs from '../components/BottomTabs';
import { getStartups, createStartup, joinStartup } from '../api/startups';
import type { Startup } from '../api/startups';
import type { Tab } from '../components/BottomTabs';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Mail } from 'lucide-react';
import SuccessNotification from '../components/SuccessNotification';
import ChatBotButton from '../components/ChatBotButton';

type FilterType = 'wszystkie' | 'startup' | 'hackaton' | 'zespół' | 'wolontariat';

export default function StartupsPage() {
  const navigate = useNavigate();
  const [startups, setStartups] = useState<Startup[]>([]);
  const [localStartups, setLocalStartups] = useState<Startup[]>([]); // Tymczasowe ogłoszenia
  const [joinedStartups, setJoinedStartups] = useState<Set<number>>(new Set()); // Dołączone zespoły (ID)
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('startups');
  const [activeFilter, setActiveFilter] = useState<FilterType>('wszystkie');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newStartup, setNewStartup] = useState({
    title: '',
    type: 'startup',
    description: '',
    skills: '',
    maxMembers: 5,
    contact: ''
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState({ title: '', message: '', type: 'startup' as const });

  useEffect(() => {
    loadStartups();
  }, [activeFilter]);

  const loadStartups = async () => {
    try {
      const data = await getStartups(activeFilter === 'wszystkie' ? undefined : activeFilter);
      setStartups(data);
    } catch (error) {
      console.error('Failed to load startups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStartup = async () => {
    if (!newStartup.title || !newStartup.description) {
      alert('Proszę wypełnić wszystkie wymagane pola');
      return;
    }

    try {
      const skillsArray = newStartup.skills.split(',').map(s => s.trim()).filter(Boolean);
      const result = await createStartup({
        ...newStartup,
        skills: skillsArray
      });
      
      // Dodaj do lokalnych ogłoszeń (tymczasowe)
      const localStartup: Startup = {
        id: Date.now(),
        title: newStartup.title,
        type: newStartup.type,
        description: newStartup.description,
        skills: skillsArray,
        members: 1,
        maxMembers: newStartup.maxMembers,
        contact: newStartup.contact,
        createdAt: new Date().toISOString(),
        images: [],
        location: '',
        duration: '',
        compensation: ''
      };
      setLocalStartups(prev => [localStartup, ...prev]);
      
      setSuccessData({
        title: 'Ogłoszenie utworzone!',
        message: `${newStartup.title} zostało dodane do listy`,
        type: 'startup'
      });
      setShowSuccess(true);
      setShowCreateModal(false);
      setNewStartup({
        title: '',
        type: 'startup',
        description: '',
        skills: '',
        maxMembers: 5,
        contact: ''
      });
      loadStartups();
    } catch (error) {
      console.error('Failed to create startup:', error);
      alert('Błąd tworzenia ogłoszenia');
    }
  };

  const handleJoin = async (id: number) => {
    try {
      const startup = startups.find(s => s.id === id) || localStartups.find(s => s.id === id);
      const result = await joinStartup(id);
      
      // Oznacz jako dołączony (tymczasowe)
      setJoinedStartups(prev => new Set([...prev, id]));
      
      // Zaktualizuj liczbę członków w lokalnych startupach
      setLocalStartups(prev => prev.map(s => 
        s.id === id ? { ...s, members: Math.min(s.members + 1, s.maxMembers) } : s
      ));
      
      setSuccessData({
        title: 'Dołączyłeś do zespołu!',
        message: `Jesteś teraz członkiem ${startup?.title || 'zespołu'}`,
        type: 'join'
      });
      setShowSuccess(true);
      loadStartups();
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

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col overflow-hidden bg-[#f6f7fb] relative">
        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-dark text-2xl mb-2">
              Połączenia
            </h1>
            <p className="font-body text-black text-sm text-gray-600">
              Znajdź zespół lub startup
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-primary text-white p-3 rounded-full hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-6 pb-4">
          <div className="flex gap-2 overflow-x-auto pb-3" style={{ scrollbarGutter: 'stable', paddingBottom: '12px' }}>
            {(['wszystkie', 'wolontariat', 'startup', 'hackaton', 'zespół'] as FilterType[]).map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  setActiveFilter(filter);
                  setLoading(true);
                }}
                className={`px-4 py-2 rounded-full font-body text-sm font-medium whitespace-nowrap transition-colors ${
                  activeFilter === filter
                    ? 'bg-primary text-white'
                    : 'bg-white text-dark border border-light-gray'
                }`}
              >
                {filter === 'wszystkie' ? 'Wszystkie' : getTypeLabel(filter)}
              </button>
            ))}
          </div>
        </div>

        {/* Startups list */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <p className="font-body text-gray-500">Ładowanie...</p>
            </div>
          ) : startups.length === 0 && localStartups.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="font-body text-gray-500">Brak ogłoszeń</p>
            </div>
          ) : (
            <>
              {/* Lokalne ogłoszenia (tymczasowe) */}
              {localStartups.length > 0 && (
                <div className="mb-4">
                  <p className="font-body text-sm font-medium text-dark mb-3 px-2">Moje ogłoszenia</p>
                  {localStartups
                    .filter(s => activeFilter === 'wszystkie' || s.type === activeFilter)
                    .map((startup) => (
                    <div key={startup.id} className="relative">
                      <div
                        className="bg-white rounded-2xl shadow-sm p-4 mb-4 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => navigate(`/startups/${startup.id}`)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-heading text-dark text-base flex-1">{startup.title}</h3>
                          <span className={`font-body text-xs px-2 py-1 rounded-full ${getTypeColor(startup.type)}`}>
                            {getTypeLabel(startup.type)}
                          </span>
                          <div className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-1 rounded-full font-body">
                            Nowe
                          </div>
                        </div>
                        <p className="font-body text-sm text-gray-700 mb-3 line-clamp-2">{startup.description}</p>
                        {startup.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {startup.skills.slice(0, 3).map((skill, idx) => (
                              <span
                                key={idx}
                                className="bg-light-gray text-dark px-2 py-1 rounded-full font-body text-xs"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-gray-500" />
                              <span className="font-body text-xs text-gray-600">
                                {startup.members}/{startup.maxMembers}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJoin(startup.id);
                            }}
                            disabled={startup.members >= startup.maxMembers || joinedStartups.has(startup.id)}
                            className={`px-4 py-2 rounded-full font-body text-xs font-medium transition-opacity ${
                              startup.members >= startup.maxMembers || joinedStartups.has(startup.id)
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : 'bg-primary text-white hover:opacity-90'
                            }`}
                          >
                            {joinedStartups.has(startup.id) ? 'Dołączono' : startup.members >= startup.maxMembers ? 'Pełny' : 'Dołącz'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* Ogłoszenia z API */}
              {startups.map((startup) => (
              <div
                key={startup.id}
                className="bg-white rounded-2xl shadow-sm p-4 mb-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(`/startups/${startup.id}`)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-heading text-dark text-base flex-1">{startup.title}</h3>
                  <span className={`font-body text-xs px-2 py-1 rounded-full ${getTypeColor(startup.type)}`}>
                    {getTypeLabel(startup.type)}
                  </span>
                </div>
                <p className="font-body text-sm text-gray-700 mb-3 line-clamp-2">{startup.description}</p>

                {startup.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {startup.skills.slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="bg-light-gray text-dark px-2 py-1 rounded-full font-body text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                    {startup.skills.length > 3 && (
                      <span className="bg-light-gray text-dark px-2 py-1 rounded-full font-body text-xs">
                        +{startup.skills.length - 3}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="font-body text-xs text-gray-600">
                        {startup.members}/{startup.maxMembers}
                      </span>
                    </div>
                    {startup.contact && (
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-gray-500" />
                        <span className="font-body text-xs text-gray-600 truncate max-w-[120px]">
                          {startup.contact}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJoin(startup.id);
                    }}
                    disabled={startup.members >= startup.maxMembers || joinedStartups.has(startup.id)}
                    className={`px-4 py-2 rounded-full font-body text-xs font-medium transition-opacity ${
                      startup.members >= startup.maxMembers || joinedStartups.has(startup.id)
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-primary text-white hover:opacity-90'
                    }`}
                  >
                    {joinedStartups.has(startup.id) ? 'Dołączono' : startup.members >= startup.maxMembers ? 'Pełny' : 'Dołącz'}
                  </button>
                </div>
              </div>
            ))}
            </>
          )}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="absolute inset-0 bg-transparent backdrop-blur-[2px] flex items-end z-50 rounded-[32px]">
            <div className="bg-white rounded-t-3xl w-full p-6 max-h-[80vh] overflow-y-auto border-t-2 border-dark/20">
              <h3 className="font-heading text-dark text-xl mb-4">Utwórz ogłoszenie</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Tytuł *</label>
                  <input
                    type="text"
                    value={newStartup.title}
                    onChange={(e) => setNewStartup({ ...newStartup, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    placeholder="Nazwa projektu/zespołu"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Typ *</label>
                  <select
                    value={newStartup.type}
                    onChange={(e) => setNewStartup({ ...newStartup, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                  >
                    <option value="startup">Startup</option>
                    <option value="hackaton">Hackaton</option>
                    <option value="zespół">Zespół</option>
                    <option value="wolontariat">Wolontariat</option>
                  </select>
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Opis *</label>
                  <textarea
                    value={newStartup.description}
                    onChange={(e) => setNewStartup({ ...newStartup, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    rows={4}
                    placeholder="Opisz projekt, czego szukasz..."
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Umiejętności</label>
                  <input
                    type="text"
                    value={newStartup.skills}
                    onChange={(e) => setNewStartup({ ...newStartup, skills: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    placeholder="React, Node.js, Python (oddzielone przecinkami)"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Maksymalna liczba członków</label>
                  <input
                    type="number"
                    min="2"
                    max="20"
                    value={newStartup.maxMembers}
                    onChange={(e) => setNewStartup({ ...newStartup, maxMembers: parseInt(e.target.value) || 5 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-dark mb-1 block">Kontakt</label>
                  <input
                    type="text"
                    value={newStartup.contact}
                    onChange={(e) => setNewStartup({ ...newStartup, contact: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl font-body"
                    placeholder="email@example.com"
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
                  onClick={handleCreateStartup}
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
          type={successData.type}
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

