
import React from 'react';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { SearchIcon } from './icons/SearchIcon';

interface HeaderProps {
    onAddProperty: () => void;
    searchTerm: string;
    onSearchChange: (term: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onAddProperty, searchTerm, onSearchChange }) => {
    return (
        <header className="bg-white shadow-md sticky top-0 z-30">
            <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h1 className="text-2xl md:text-3xl font-bold text-brand-blue whitespace-nowrap">
                    Gestor de Aluguéis
                </h1>
                
                <div className="flex items-center w-full sm:w-auto gap-4">
                    {/* Campo de Busca */}
                    <div className="relative flex-grow sm:flex-grow-0 w-full sm:w-64 md:w-80">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:bg-white focus:ring-1 focus:ring-brand-blue focus:border-brand-blue sm:text-sm transition duration-150 ease-in-out"
                            placeholder="Localizar imóvel ou inquilino..."
                        />
                    </div>

                    <button 
                        onClick={onAddProperty}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-brand-blue-light text-white font-semibold rounded-lg shadow-md hover:bg-brand-blue transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-brand-blue-light focus:ring-opacity-75"
                    >
                        <PlusCircleIcon className="w-6 h-6" />
                        <span className="hidden md:block">Adicionar</span>
                    </button>
                </div>
            </div>
        </header>
    );
};
