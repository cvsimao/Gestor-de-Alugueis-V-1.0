
import React from 'react';
import { Property, BoletoStatus, GuaranteeType } from '../types';
import { CalendarIcon } from './icons/CalendarIcon';
import { AlertTriangleIcon } from './icons/AlertTriangleIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { DollarSignIcon } from './icons/DollarSignIcon';
import { MapPinIcon } from './icons/MapPinIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';

interface PropertyCardProps {
    property: Property;
    onEdit: (property: Property) => void;
    onDelete: (id: string) => void;
    onToggleBoleto: (id: string) => void;
    onOpenPaymentHistory: (property: Property) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onEdit, onDelete, onToggleBoleto, onOpenPaymentHistory }) => {
    const today = new Date();
    const currentMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const isPaidCurrentMonth = property.payments?.[currentMonthKey]?.paid;
    const isLate = !isPaidCurrentMonth && today.getDate() > property.dueDay;

    // Contract expiration logic
    today.setHours(0,0,0,0);
    const endDate = new Date(property.contractEndDate + 'T00:00:00');
    const timeDiff = endDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

    const isExpiringSoon = daysRemaining <= 60 && daysRemaining > 0;
    const isExpired = daysRemaining <= 0;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    };
    
    const formatCurrency = (value: number) => {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    const displayName = property.name || property.address;
    const guaranteeType = property.guaranteeType || GuaranteeType.Fiador;

    // Border color based on payment status
    let cardBorderClass = "border-brand-blue";
    if (isLate) cardBorderClass = "border-red-500 ring-2 ring-red-200";
    else if (isPaidCurrentMonth) cardBorderClass = "border-green-500";

    return (
        <div className={`bg-white rounded-lg shadow-lg overflow-hidden flex flex-col transition-transform duration-300 hover:scale-105 border-t-4 ${cardBorderClass}`}>
            <div className="p-5 flex-grow relative">
                {isLate && (
                    <div className="absolute top-2 right-2 animate-bounce">
                        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm uppercase tracking-wide">
                            Em Atraso
                        </span>
                    </div>
                )}
                 {isPaidCurrentMonth && (
                    <div className="absolute top-2 right-2">
                        <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm uppercase tracking-wide flex items-center gap-1">
                            <CheckCircleIcon className="w-3 h-3" /> Pago
                        </span>
                    </div>
                )}

                {/* Header */}
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-brand-blue pr-16 leading-tight truncate" title={displayName}>
                        {displayName}
                    </h3>
                </div>
                
                <div className="flex space-x-1 flex-shrink-0 mb-3 absolute top-2 right-16 md:static md:right-auto md:top-auto md:mb-2 md:justify-end">
                    <button onClick={() => onEdit(property)} className="p-1 text-gray-400 hover:text-brand-blue-light transition-colors rounded-full hover:bg-gray-100"><EditIcon className="w-4 h-4"/></button>
                    <button onClick={() => onDelete(property.id)} className="p-1 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-gray-100"><TrashIcon className="w-4 h-4"/></button>
                </div>

                {/* Address */}
                <div className="flex items-start text-gray-500 text-xs mb-3">
                    <MapPinIcon className="w-4 h-4 mr-1 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-2" title={property.address}>{property.address}</span>
                </div>

                {/* Tags: Guarantee */}
                <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        <ShieldCheckIcon className="w-3 h-3 mr-1" />
                        {guaranteeType}
                    </span>
                </div>

                <p className="text-sm text-gray-600 mb-4 border-b border-gray-100 pb-3">
                    Inquilino: <span className="font-medium text-gray-900">{property.tenantName}</span>
                </p>

                <div className="space-y-3 text-sm">
                    {/* Finance */}
                    <div className="bg-gray-50 p-2 rounded space-y-1 border border-gray-100">
                        <div className="flex items-center justify-between">
                             <div className="flex items-center text-gray-700">
                                <DollarSignIcon className="w-5 h-5 mr-2 text-green-600"/>
                                <span>Aluguel: <span className="font-bold text-gray-900">{formatCurrency(property.rentValue)}</span></span>
                             </div>
                             <div className="text-xs font-semibold text-gray-500 bg-white px-2 py-1 rounded border">
                                Dia {property.dueDay}
                             </div>
                        </div>

                        {property.iptuIncluded && property.iptuValue && (
                             <div className="ml-7 text-xs text-gray-500 flex items-center">
                                <span>+ IPTU: {formatCurrency(property.iptuValue)} (Incluso)</span>
                             </div>
                        )}
                         {property.iptuIncluded && !property.iptuValue && (
                             <div className="ml-7 text-xs text-gray-500 flex items-center">
                                <span>+ IPTU (Valor não inf.)</span>
                             </div>
                        )}
                        {!property.iptuIncluded && (
                            <div className="ml-7 text-xs text-gray-400 italic">
                                IPTU não incluso
                            </div>
                        )}
                    </div>

                    {/* Dates */}
                    <div className="flex items-center text-gray-600">
                        <CalendarIcon className="w-5 h-5 mr-2 text-gray-400"/>
                        <span>{formatDate(property.contractStartDate)} - {formatDate(property.contractEndDate)}</span>
                    </div>
                    
                    {isExpiringSoon && (
                        <div className="flex items-center text-yellow-700 bg-yellow-50 p-2 rounded-md border border-yellow-100 text-xs font-medium">
                            <AlertTriangleIcon className="w-4 h-4 mr-2 flex-shrink-0"/>
                            <span>Vence em {daysRemaining} dias</span>
                        </div>
                    )}
                    {isExpired && (
                         <div className="flex items-center text-red-700 bg-red-50 p-2 rounded-md border border-red-100 text-xs font-medium">
                            <AlertTriangleIcon className="w-4 h-4 mr-2 flex-shrink-0"/>
                            <span>Contrato vencido</span>
                        </div>
                    )}

                    {/* Notes - Truncated */}
                    {property.contractNotes && (
                        <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                            <p className="font-semibold mb-1 text-gray-400 uppercase tracking-wider" style={{fontSize: '0.65rem'}}>Observações</p>
                            <p className="line-clamp-2 italic">"{property.contractNotes}"</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="p-3 bg-gray-50 border-t border-gray-200 grid grid-cols-2 gap-2">
                <button 
                    onClick={() => onOpenPaymentHistory(property)}
                    className={`col-span-2 flex items-center justify-center gap-2 px-3 py-2 text-sm font-bold rounded-md transition-all duration-300 shadow-sm ${
                        isLate 
                        ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' 
                        : isPaidCurrentMonth 
                            ? 'bg-green-600 text-white hover:bg-green-700' 
                            : 'bg-brand-blue text-white hover:bg-brand-blue-light'
                    }`}
                >
                    <ClipboardIcon className="w-5 h-5" />
                    {isLate ? 'REGISTRAR PAGAMENTO (ATRASADO)' : 'Financeiro / Pagamentos'}
                </button>

                <button 
                    onClick={() => onToggleBoleto(property.id)}
                    className={`col-span-2 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-md transition-all duration-300 shadow-sm ${
                        property.boletoStatus === BoletoStatus.Enviado 
                        ? 'bg-white text-green-700 border border-green-200 hover:bg-green-50' 
                        : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
                    }`}
                >
                    {property.boletoStatus === BoletoStatus.Enviado ? <CheckCircleIcon className="w-4 h-4"/> : <XCircleIcon className="w-4 h-4 text-gray-400"/>}
                    {property.boletoStatus === BoletoStatus.Enviado ? 'Boleto Enviado' : 'Boleto Pendente'}
                </button>
            </div>
        </div>
    );
};
