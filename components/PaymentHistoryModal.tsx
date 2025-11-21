
import React from 'react';
import { Property } from '../types';
import { XCircleIcon } from './icons/XCircleIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';

interface PaymentHistoryModalProps {
    property: Property;
    onClose: () => void;
    onTogglePayment: (propertyId: string, monthKey: string) => void;
}

export const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({ property, onClose, onTogglePayment }) => {
    const generateMonthList = () => {
        const months = [];
        
        // Determinar Data Inicial
        // Regra: Começar "da criação do app" (uso atual). 
        // Implementação: Começa em 1º de Janeiro do Ano Atual, a menos que o contrato seja MAIS NOVO que isso.
        const today = new Date();
        const currentYearStart = new Date(today.getFullYear(), 0, 1); // 01 de Janeiro do ano atual
        
        let start = property.contractStartDate ? new Date(property.contractStartDate) : new Date();
        
        // Se o contrato começou antes deste ano, cortamos o histórico antigo e mostramos a partir deste ano
        if (start < currentYearStart) {
            start = new Date(currentYearStart);
        }

        // Determinar Data Final
        // Regra: Vai até o fim do contrato ou 1 ano no futuro
        const end = property.contractEndDate ? new Date(property.contractEndDate) : new Date();
        const oneYearFromNow = new Date();
        oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

        // Se o fim do contrato for muito longe, ou não definido, limitamos a visualização a 1 ano à frente para não poluir
        if (!property.contractEndDate || end > oneYearFromNow) {
            end.setTime(oneYearFromNow.getTime());
        }

        const current = new Date(start);
        // Ajustar para o dia 1 para evitar pular meses (ex: 31 de jan -> +1 mes -> 3 de mar em anos não bissextos se fev tiver 28)
        current.setDate(1);

        // Garantir que o loop não seja infinito se as datas estiverem erradas
        let safetyCounter = 0;
        while (current <= end && safetyCounter < 120) { // Max 10 anos de visualização por segurança
            const monthKey = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
            
            // Clonar a data para não alterar a referência no loop
            const monthDate = new Date(current);
            
            months.push({
                key: monthKey,
                date: monthDate,
                isPaid: property.payments?.[monthKey]?.paid || false
            });
            
            current.setMonth(current.getMonth() + 1);
            safetyCounter++;
        }
        
        return months;
    };

    const monthsList = generateMonthList();
    const today = new Date();

    const getStatusColor = (month: { key: string, date: Date, isPaid: boolean }) => {
        if (month.isPaid) return 'bg-green-100 text-green-800 border-green-200';
        
        // Lógica de Atraso
        // Atrasado se: NÃO pago E (mês passado OU (mês atual E dia atual > dia vencimento))
        const monthDate = month.date;
        
        // Comparações de data
        const isPastMonth = monthDate.getFullYear() < today.getFullYear() || 
                           (monthDate.getFullYear() === today.getFullYear() && monthDate.getMonth() < today.getMonth());
        
        const isCurrentMonth = monthDate.getFullYear() === today.getFullYear() && monthDate.getMonth() === today.getMonth();
        const isLateInCurrentMonth = isCurrentMonth && today.getDate() > property.dueDay;

        if (!month.isPaid && (isPastMonth || isLateInCurrentMonth)) {
            return 'bg-red-100 text-red-800 border-red-200 animate-pulse';
        }

        return 'bg-gray-50 text-gray-600 border-gray-200';
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
                <div className="p-5 border-b flex justify-between items-center bg-brand-blue text-white rounded-t-lg">
                    <div>
                        <h2 className="text-xl font-bold">Histórico de Pagamentos</h2>
                        <p className="text-sm opacity-90">{property.name}</p>
                    </div>
                    <button onClick={onClose} className="text-white hover:bg-brand-blue-light rounded-full p-1">
                        <XCircleIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="bg-yellow-50 p-2 text-center text-xs text-yellow-700 border-b border-yellow-100">
                    Visualizando pagamentos a partir de {monthsList[0]?.date.getFullYear() || today.getFullYear()} (Ciclo Atual)
                </div>
                
                <div className="p-4 flex-grow overflow-y-auto space-y-3">
                    <div className="text-center mb-4">
                        <span className="text-sm text-gray-500">Dia do Vencimento: <strong className="text-gray-800">{property.dueDay}</strong></span>
                    </div>
                    
                    {monthsList.length === 0 ? (
                        <div className="text-center text-gray-500 py-4">Nenhum período ativo para este ano.</div>
                    ) : (
                        monthsList.map((month) => (
                            <div 
                                key={month.key} 
                                className={`flex justify-between items-center p-3 border rounded-lg transition-colors ${getStatusColor(month)}`}
                            >
                                <div className="flex flex-col">
                                    <span className="font-semibold text-lg capitalize">
                                        {month.date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                                    </span>
                                    <span className="text-xs opacity-80">
                                        Vencimento: {property.dueDay}/{month.key.split('-')[1]}
                                    </span>
                                </div>
                                
                                <button
                                    onClick={() => onTogglePayment(property.id, month.key)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold transition-transform active:scale-95 shadow-sm ${
                                        month.isPaid 
                                        ? 'bg-green-600 text-white hover:bg-green-700' 
                                        : 'bg-white border border-gray-300 text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                                    }`}
                                >
                                    {month.isPaid ? (
                                        <>
                                            <CheckCircleIcon className="w-4 h-4" />
                                            <span>PAGO</span>
                                        </>
                                    ) : (
                                        <span>MARCAR PAGO</span>
                                    )}
                                </button>
                            </div>
                        ))
                    )}
                </div>
                
                <div className="p-4 border-t bg-gray-50 text-center text-xs text-gray-500 rounded-b-lg">
                    Clique no botão para alternar o status do pagamento.
                </div>
            </div>
        </div>
    );
};
