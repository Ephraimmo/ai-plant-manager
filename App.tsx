import React, { useState } from 'react';
import { Plant } from './types';
import AddPlantModal from './components/AddPlantModal';
import PlantTable from './components/PlantTable';
import PlantDetailsModal from './components/PlantDetailsModal';
import { useFirebasePlants } from './services/firebaseIntegration';
import Sidebar from './components/Sidebar';
import DeviceManagement from './components/DeviceManagement';
import Dashboard from './components/Dashboard';
import Reports from './components/Reports';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingPlant, setViewingPlant] = useState<Plant | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [path, setPath] = useState<string>(typeof window !== 'undefined' ? window.location.pathname : '/');
  
  const {
    plants,
    loading,
    error,
    addPlant,
    removePlant,
    handleWateringAction,
    handleCountdownComplete,
    handleToggleRoof,
    handleRoofCycleComplete,
    searchPlants,
    clearError
  } = useFirebasePlants();

  const handleAddPlant = async (plant: Omit<Plant, 'id' | 'lastWatered' | 'nextWatering' | 'wateringState' | 'roofState' | 'roofOpenUntil'>) => {
    try {
      await addPlant(plant);
      setIsModalOpen(false);
    } catch (err) {
      console.error('Failed to add plant:', err);
    }
  };

  const handleRemovePlant = async (id: string) => {
    try {
      await removePlant(id);
    } catch (err) {
      console.error('Failed to remove plant:', err);
    }
  };

  const handleWateringActionAsync = async (id: string) => {
    try {
      await handleWateringAction(id);
    } catch (err) {
      console.error('Failed to update watering state:', err);
    }
  };

  const handleCountdownCompleteAsync = async (id: string) => {
    try {
      await handleCountdownComplete(id);
    } catch (err) {
      console.error('Failed to update watering state:', err);
    }
  };

  const handleToggleRoofAsync = async (id: string) => {
    try {
      await handleToggleRoof(id);
    } catch (err) {
      console.error('Failed to update roof state:', err);
    }
  };

  const handleRoofCycleCompleteAsync = async (id: string) => {
    try {
      await handleRoofCycleComplete(id);
    } catch (err) {
      console.error('Failed to update roof state:', err);
    }
  };

  const handleViewPlant = (plant: Plant) => {
    setViewingPlant(plant);
  };

  const filteredPlants = searchPlants(searchTerm);

  // Keep viewingPlant in sync with latest updates from the realtime plants list
  React.useEffect(() => {
    if (!viewingPlant) return;
    const latest = plants.find(p => p.id === viewingPlant.id);
    if (latest && latest !== viewingPlant) {
      setViewingPlant(latest);
    }
  }, [plants, viewingPlant]);

  // Re-render on navigation changes
  React.useEffect(() => {
    const handler = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  const routeKey = (path || '').replace('/', '').toLowerCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 font-sans p-2 sm:p-4 lg:p-6 xl:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-6">
          <Sidebar onNavigate={(route) => {
            try { window.history.pushState({}, '', route); } catch {}
            try { window.dispatchEvent(new PopStateEvent('popstate')); } catch {}
          }} />
          <div className="flex-1">
            {routeKey === 'devices' ? (
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-green-800 mb-4">Device Management</h1>
                <DeviceManagement />
              </div>
            ) : routeKey === 'reports' ? (
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-green-800 mb-4">Reports</h1>
                <Reports plants={plants} loading={loading} />
              </div>
            ) : routeKey === 'dashboard' || routeKey === '' ? (
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-green-800 mb-4">Dashboard</h1>
                <Dashboard plants={plants} loading={loading} />
              </div>
            ) : (
              <>
            
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
            </svg>
            <h1 className="text-4xl md:text-5xl font-bold text-green-800 tracking-tight">
              AI Plant Manager
            </h1>
          </div>
          <p className="text-lg text-green-700">
            Let AI help you become the perfect plant parent.
          </p>
        </header>

        <main>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="relative w-full sm:w-auto sm:max-w-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                </div>
                <input
                    type="text"
                    placeholder="Search by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                />
            </div>

            <button
                onClick={() => setIsModalOpen(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-2 h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add New Plant
            </button>
          </div>
          
          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              <p className="mt-2 text-green-700">Loading plants...</p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
              <div className="flex justify-between items-center">
                <span>{error}</span>
                <button 
                  onClick={clearError}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {!loading && (
            <>
              <PlantTable 
                plants={filteredPlants}
                totalPlants={plants.length}
                onRemove={handleRemovePlant} 
                onWateringAction={handleWateringActionAsync}
                onCountdownComplete={handleCountdownCompleteAsync}
                onView={handleViewPlant}
              />

              <AddPlantModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAddPlant={handleAddPlant}
              />
            </>
          )}

          {viewingPlant && (
            <PlantDetailsModal 
              plant={viewingPlant}
              onClose={() => setViewingPlant(null)}
              onToggleRoof={handleToggleRoofAsync}
              onRoofCycleComplete={handleRoofCycleCompleteAsync}
              onWateringAction={handleWateringActionAsync}
              onCountdownComplete={handleCountdownCompleteAsync}
            />
          )}

        </main>

              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default App;