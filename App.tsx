
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { PropertyForm } from './components/PropertyForm';
import { PaymentHistoryModal } from './components/PaymentHistoryModal';
import { Property, BoletoStatus } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

const generateId = () => {
    // Fallback for environments without crypto.randomUUID
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

const App: React.FC = () => {
    const [properties, setProperties] = useLocalStorage<Property[]>('properties', []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [editingProperty, setEditingProperty] = useState<Property | null>(null);
    const [selectedPropertyForPayment, setSelectedPropertyForPayment] = useState<Property | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const handleOpenModal = useCallback((property: Property | null = null) => {
        setEditingProperty(property);
        setIsModalOpen(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setEditingProperty(null);
        setIsModalOpen(false);
    }, []);

    const handleOpenPaymentHistory = useCallback((property: Property) => {
        setSelectedPropertyForPayment(property);
        setIsPaymentModalOpen(true);
    }, []);

    const handleClosePaymentHistory = useCallback(() => {
        setSelectedPropertyForPayment(null);
        setIsPaymentModalOpen(false);
    }, []);

    const handleSaveProperty = useCallback((propertyData: Omit<Property, 'id'>) => {
        if (editingProperty) {
            setProperties(prev => 
                prev.map(p => p.id === editingProperty.id ? { ...propertyData, id: p.id } : p)
            );
        } else {
            setProperties(prev => [...prev, { ...propertyData, id: generateId() }]);
        }
        handleCloseModal();
    }, [editingProperty, setProperties, handleCloseModal]);

    const handleDeleteProperty = useCallback((id: string) => {
        if(window.confirm('Tem certeza que deseja excluir este imóvel?')) {
            setProperties(prev => prev.filter(p => p.id !== id));
        }
    }, [setProperties]);

    const handleToggleBoletoStatus = useCallback((id: string) => {
        setProperties(prev => 
            prev.map(p => 
                p.id === id 
                ? { ...p, boletoStatus: p.boletoStatus === BoletoStatus.Enviado ? BoletoStatus.Pendente : BoletoStatus.Enviado } 
                : p
            )
        );
    }, [setProperties]);

    const handleTogglePayment = useCallback((propertyId: string, monthKey: string) => {
        setProperties(prev => prev.map(p => {
            if (p.id !== propertyId) return p;

            const currentPayments = p.payments || {};
            const isCurrentlyPaid = currentPayments[monthKey]?.paid;
            
            return {
                ...p,
                payments: {
                    ...currentPayments,
                    [monthKey]: {
                        paid: !isCurrentlyPaid,
                        paidDate: !isCurrentlyPaid ? new Date().toISOString() : undefined
                    }
                }
            };
        }));

        // Update local selected property to reflect changes immediately in the modal
        setSelectedPropertyForPayment(prev => {
             if(prev && prev.id === propertyId) {
                 const currentPayments = prev.payments || {};
                 const isCurrentlyPaid = currentPayments[monthKey]?.paid;
                 return {
                     ...prev,
                     payments: {
                         ...currentPayments,
                         [monthKey]: {
                             paid: !isCurrentlyPaid,
                             paidDate: !isCurrentlyPaid ? new Date().toISOString() : undefined
                         }
                     }
                 }
             }
             return prev;
        });

    }, [setProperties]);

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <Header 
                onAddProperty={() => handleOpenModal()} 
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />
            <main className="p-4 md:p-8">
                <Dashboard 
                    properties={properties}
                    searchTerm={searchTerm}
                    onEdit={handleOpenModal}
                    onDelete={handleDeleteProperty}
                    onToggleBoleto={handleToggleBoletoStatus}
                    onOpenPaymentHistory={handleOpenPaymentHistory}
                />
            </main>
            {isModalOpen && (
                <PropertyForm 
                    property={editingProperty} 
                    onClose={handleCloseModal} 
                    onSave={handleSaveProperty}
                />
            )}
            {isPaymentModalOpen && selectedPropertyForPayment && (
                <PaymentHistoryModal 
                    property={selectedPropertyForPayment}
                    onClose={handleClosePaymentHistory}
                    onTogglePayment={handleTogglePayment}
                />
            )}
        </div>
    );
};

export default App;
