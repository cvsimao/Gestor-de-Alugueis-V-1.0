
import React, { useState } from 'react';
import { Property } from '../types';
import { PropertyCard } from './PropertyCard';
import { CalendarView } from './CalendarView';

interface DashboardProps {
    properties: Property[];
    searchTerm: string;
    onEdit: (property: Property) => void;
    onDelete: (id: string) => void;
    onToggleBoleto: (id: string) => void;
    onOpenPaymentHistory: (property: Property) => void;
}

type ViewMode = 'grid' | 'calendar';

export const Dashboard: React.FC<DashboardProps> = ({ properties, searchTerm, onEdit, onDelete, onToggleBoleto, onOpenPaymentHistory }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    const filteredProperties = properties.filter(property => {
        const searchLower = searchTerm.toLowerCase();
        return (
            property.name.toLowerCase().includes(searchLower) ||
            property.tenantName.toLowerCase().includes(searchLower) ||
            property.address.toLowerCase().includes(searchLower)
        );
    });

    if (properties.length === 0) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-semibold text-gray-600">Nenhum imóvel cadastrado.</h2>
                <p className="mt-2 text-gray-500">Clique em "Adicionar" no topo para começar.</p>
            </div>
        );
    }
    
    return (
        <div>
            <div className="flex justify-end mb-4">
                {/* Toggle de Visualização */}
                <div className="bg-white p-1 rounded-lg shadow-sm border border-gray-200 inline-flex whitespace-nowrap">
                    <button 
                        onClick={() => setViewMode('grid')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-brand-blue text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Lista
                    </button>
                    <button 
                        onClick={() => setViewMode('calendar')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewMode === 'calendar' ? 'bg-brand-blue text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Calendário
                    </button>
                </div>
            </div>

            {filteredProperties.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                    <p className="text-gray-500">Nenhum imóvel encontrado para "<span className="font-bold">{searchTerm}</span>".</p>
                </div>
            ) : (
                <>
                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredProperties.map(property => (
                                <PropertyCard 
                                    key={property.id}
                                    property={property}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    onToggleBoleto={onToggleBoleto}
                                    onOpenPaymentHistory={onOpenPaymentHistory}
                                />
                            ))}
                        </div>
                    ) : (
                        <CalendarView properties={filteredProperties} />
                    )}
                </>
            )}
        </div>
    );
};
