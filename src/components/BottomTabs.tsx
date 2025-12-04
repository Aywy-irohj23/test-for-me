import React from 'react';

export type Tab = 'places' | 'food' | 'startups' | 'calendar';

interface BottomTabsProps {
    activeTab: Tab;
    onTabChange: (tab: Tab) => void;
}

export default function BottomTabs({ activeTab, onTabChange }: BottomTabsProps) {
    const baseBtn =
        'flex-1 text-center px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors';
    const activeClasses = 'bg-primary text-white';
    const inactiveClasses = 'bg-transparent text-gray-900';

    return (
        <div className="w-full flex justify-center">
            <div className="flex items-center bg-white border border-gray-300 rounded-full px-2 py-1 shadow-sm w-full max-w-sm">
                <button
                    type="button"
                    onClick={() => onTabChange('places')}
                    className={`${baseBtn} ml-1 ${
                        activeTab === 'places' ? activeClasses : inactiveClasses
                    }`}
                >
                    Nauka
                </button>

                <button
                    type="button"
                    onClick={() => onTabChange('food')}
                    className={`${baseBtn} ${
                        activeTab === 'food' ? activeClasses : inactiveClasses
                    }`}
                >
                    Jedzenie
                </button>

                <button
                    type="button"
                    onClick={() => onTabChange('startups')}
                    className={`${baseBtn} ${
                        activeTab === 'startups' ? activeClasses : inactiveClasses
                    }`}
                >
                    Wolontariat
                </button>

                <button
                    type="button"
                    onClick={() => onTabChange('calendar')}
                    className={`${baseBtn} mr-1 ${
                        activeTab === 'calendar' ? activeClasses : inactiveClasses
                    }`}
                >
                    Kalendarz
                </button>
            </div>
        </div>
    );
}
