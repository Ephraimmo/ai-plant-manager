import React from 'react';

interface SidebarProps {
    onNavigate?: (route: string) => void;
}

const items = [
    { key: 'dashboard', label: 'Dashboard', icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M13 5v6m8 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    ) },
    { key: 'devices', label: 'Devices', icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
    ) },
    { key: 'plants', label: 'Plants', icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0l3 3m-3-3l-3 3m9-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    ) },
    { key: 'reports', label: 'Reports', icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-6a2 2 0 012-2h8m0 0l-3-3m3 3l-3 3M9 7H5a2 2 0 00-2 2v10a2 2 0 002 2h10"/></svg>
    ) },
];

const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
    let current = '';
    try {
        current = (window.location?.pathname || '').replace('/', '');
    } catch {}

    return (
        <aside className="hidden md:flex md:flex-col md:w-56 shrink-0 h-screen sticky top-0 bg-white/80 backdrop-blur border-r border-gray-200">
            <div className="px-5 py-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                    </div>
                    <span className="font-semibold text-green-800">AI Plant Manager</span>
                </div>
            </div>
            <nav className="p-3 space-y-1 overflow-y-auto">
                {items.map(i => {
                    const active = current === i.key;
                    return (
                        <button
                            key={i.key}
                            onClick={() => onNavigate?.('/' + i.key)}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${active ? 'bg-green-100 text-green-800' : 'text-gray-700 hover:bg-gray-100'}`}
                        >
                            <span className="text-green-700">{i.icon}</span>
                            <span>{i.label}</span>
                        </button>
                    );
                })}
            </nav>
        </aside>
    );
};

export default Sidebar;
