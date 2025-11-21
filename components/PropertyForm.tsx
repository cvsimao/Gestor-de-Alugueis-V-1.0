
import React, { useState, useEffect } from 'react';
import { Property, BoletoStatus, GuaranteeType } from '../types';

interface PropertyFormProps {
    property: Property | null;
    onClose: () => void;
    onSave: (propertyData: Omit<Property, 'id'>) => void;
}

export const PropertyForm: React.FC<PropertyFormProps> = ({ property, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        tenantName: '',
        rentValue: '',
        dueDay: '5', // Default dia 5
        contractStartDate: '',
        contractEndDate: '',
        contractNotes: '',
        iptuIncluded: false,
        iptuValue: '',
        guaranteeType: GuaranteeType.Fiador as GuaranteeType,
    });

    useEffect(() => {
        if (property) {
            setFormData({
                name: property.name || '',
                address: property.address,
                tenantName: property.tenantName,
                rentValue: property.rentValue.toString(),
                dueDay: property.dueDay ? property.dueDay.toString() : '5',
                contractStartDate: property.contractStartDate,
                contractEndDate: property.contractEndDate,
                contractNotes: property.contractNotes || '',
                iptuIncluded: property.iptuIncluded || false,
                iptuValue: property.iptuValue?.toString() || '',
                guaranteeType: property.guaranteeType || GuaranteeType.Fiador,
            });
        }
    }, [property]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: checked }));
    };

    const handleGuaranteeChange = (type: GuaranteeType) => {
        setFormData(prev => ({ ...prev, guaranteeType: type }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            rentValue: parseFloat(formData.rentValue) || 0,
            dueDay: parseInt(formData.dueDay) || 5,
            iptuValue: formData.iptuIncluded ? (parseFloat(formData.iptuValue) || 0) : undefined,
            boletoStatus: property?.boletoStatus ?? BoletoStatus.Pendente,
            payments: property?.payments || {},
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-full overflow-y-auto">
                <div className="p-6 border-b">
                    <h2 className="text-2xl font-bold text-brand-blue">{property ? 'Editar Imóvel' : 'Adicionar Novo Imóvel'}</h2>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-6">
                        {/* Informações Básicas */}
                        <div className="grid grid-cols-1 gap-4">
                             <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome do Imóvel (Apelido)</label>
                                <input 
                                    type="text" 
                                    id="name" 
                                    name="name" 
                                    value={formData.name} 
                                    onChange={handleChange} 
                                    placeholder="Ex: Casa da Praia, Ap. Centro"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-gray-700">Endereço Completo</label>
                                <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"/>
                            </div>
                        </div>

                        {/* Inquilino e Garantia */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="tenantName" className="block text-sm font-medium text-gray-700">Nome do Inquilino</label>
                                <input type="text" id="tenantName" name="tenantName" value={formData.tenantName} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Garantia</label>
                                <div className="flex rounded-md shadow-sm" role="group">
                                    {Object.values(GuaranteeType).map((type, index, array) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => handleGuaranteeChange(type)}
                                            className={`
                                                flex-1 px-2 py-2 text-xs sm:text-sm font-medium border border-gray-300 
                                                focus:z-10 focus:ring-2 focus:ring-brand-blue-light focus:text-brand-blue
                                                ${formData.guaranteeType === type 
                                                    ? 'bg-brand-blue text-white border-brand-blue hover:bg-brand-blue-light' 
                                                    : 'bg-white text-gray-700 hover:bg-gray-50'}
                                                ${index === 0 ? 'rounded-l-lg' : ''}
                                                ${index === array.length - 1 ? 'rounded-r-lg' : ''}
                                                ${index !== 0 ? '-ml-px' : ''}
                                                transition-colors duration-200
                                            `}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Valores Financeiros */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="text-sm font-semibold text-gray-700 mb-3">Financeiro</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                <div>
                                    <label htmlFor="rentValue" className="block text-sm font-medium text-gray-700">Valor do Aluguel (R$)</label>
                                    <input type="number" id="rentValue" name="rentValue" step="0.01" value={formData.rentValue} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"/>
                                </div>
                                <div>
                                    <label htmlFor="dueDay" className="block text-sm font-medium text-gray-700">Dia do Vencimento</label>
                                    <input type="number" id="dueDay" name="dueDay" min="1" max="31" value={formData.dueDay} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"/>
                                </div>
                                <div>
                                    <div className="flex items-center mb-2">
                                        <input 
                                            id="iptuIncluded" 
                                            name="iptuIncluded" 
                                            type="checkbox" 
                                            checked={formData.iptuIncluded}
                                            onChange={handleCheckboxChange}
                                            className="h-4 w-4 text-brand-blue focus:ring-brand-blue-light border-gray-300 rounded"
                                        />
                                        <label htmlFor="iptuIncluded" className="ml-2 block text-sm text-gray-900">
                                            IPTU Incluso?
                                        </label>
                                    </div>
                                    {formData.iptuIncluded && (
                                        <div className="animate-fadeIn">
                                            <label htmlFor="iptuValue" className="block text-xs font-medium text-gray-500">Valor do IPTU (R$)</label>
                                            <input 
                                                type="number" 
                                                id="iptuValue" 
                                                name="iptuValue" 
                                                step="0.01" 
                                                value={formData.iptuValue} 
                                                onChange={handleChange} 
                                                placeholder="0,00"
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Prazos */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="contractStartDate" className="block text-sm font-medium text-gray-700">Início do Contrato</label>
                                <input type="date" id="contractStartDate" name="contractStartDate" value={formData.contractStartDate} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"/>
                            </div>
                            <div>
                                <label htmlFor="contractEndDate" className="block text-sm font-medium text-gray-700">Fim do Contrato</label>
                                <input type="date" id="contractEndDate" name="contractEndDate" value={formData.contractEndDate} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"/>
                            </div>
                        </div>

                        {/* Observações */}
                        <div>
                            <label htmlFor="contractNotes" className="block text-sm font-medium text-gray-700">Observações sobre o Contrato</label>
                            <textarea 
                                id="contractNotes" 
                                name="contractNotes" 
                                rows={3} 
                                value={formData.contractNotes} 
                                onChange={handleChange} 
                                placeholder="Ex: Reajuste anual pelo IGPM; Aceita animais de pequeno porte..."
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-blue-light focus:border-brand-blue-light sm:text-sm"
                            />
                        </div>

                    </div>
                    <div className="p-6 bg-gray-50 flex justify-end space-x-3 rounded-b-lg">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors">Cancelar</button>
                        <button type="submit" className="px-4 py-2 bg-brand-blue-light text-white font-semibold rounded-lg shadow-md hover:bg-brand-blue transition-colors">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
