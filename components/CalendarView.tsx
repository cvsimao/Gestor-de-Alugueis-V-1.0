
import React, { useState } from 'react';
import { Property } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';

interface CalendarViewProps {
    properties: Property[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ properties }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    
    const monthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    // Helper to check status for a property on this specific month
    const getPropertyStatus = (property: Property) => {
        const isPaid = property.payments?.[monthKey]?.paid;
        const today = new Date();
        today.setHours(0,0,0,0);

        // Create date object for this specific due date in the viewed month
        const dueDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), property.dueDay);
        
        // If paid, it's green.
        if (isPaid) return 'paid';

        // If not paid:
        // Check if viewed month is past, OR viewed month is current and day has passed
        const isPastDue = dueDate < today;
        
        if (!isPaid && isPastDue) return 'late';
        
        return 'pending';
    };

    const renderDays = () => {
        const days = [];
        
        // Empty slots for days before start of month
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50 border border-gray-100"></div>);
        }

        // Actual days
        for (let day = 1; day <= daysInMonth; day++) {
            // Find properties due on this day
            const propertiesDue = properties.filter(p => p.dueDay === day);

            days.push(
                <div key={day} className="h-24 md:h-32 border border-gray-200 bg-white p-1 relative group overflow-hidden hover:overflow-visible hover:z-10">
                    <span className="font-bold text-gray-400 text-sm p-1">{day}</span>
                    <div className="space-y-1 mt-1 overflow-y-auto max-h-[calc(100%-20px)]">
                        {propertiesDue.map(p => {
                            const status = getPropertyStatus(p);
                            let bgColor = 'bg-gray-100 border-gray-300 text-gray-600'; // Pending
                            if (status === 'paid') bgColor = 'bg-green-100 border-green-300 text-green-800';
                            if (status === 'late') bgColor = 'bg-red-100 border-red-300 text-red-800';

                            return (
                                <div 
                                    key={p.id} 
                                    className={`text-[10px] md:text-xs p-1 rounded border truncate cursor-help ${bgColor}`}
                                    title={`${p.name} - ${status === 'late' ? 'ATRASADO' : status === 'paid' ? 'PAGO' : 'PENDENTE'}`}
                                >
                                    {status === 'paid' && <CheckCircleIcon className="w-3 h-3 inline mr-1"/>}
                                    {status === 'late' && <XCircleIcon className="w-3 h-3 inline mr-1"/>}
                                    {p.name}
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }
        return days;
    };

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-200 rounded-full font-bold text-gray-600">&lt;</button>
                <h2 className="text-xl font-bold text-brand-blue capitalize">
                    {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </h2>
                <button onClick={handleNextMonth} className="p-2 hover:bg-gray-200 rounded-full font-bold text-gray-600">&gt;</button>
            </div>
            
            <div className="grid grid-cols-7 bg-brand-blue text-white text-center py-2 text-sm font-semibold">
                <div>Dom</div>
                <div>Seg</div>
                <div>Ter</div>
                <div>Qua</div>
                <div>Qui</div>
                <div>Sex</div>
                <div>Sáb</div>
            </div>
            
            <div className="grid grid-cols-7">
                {renderDays()}
            </div>

            <div className="p-4 flex gap-4 text-sm bg-gray-50 border-t">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-100 border border-green-300 rounded"></div> Pago</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-100 border border-red-300 rounded"></div> Atrasado</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-100 border border-gray-300 rounded"></div> Pendente</div>
            </div>
        </div>
    );
};
