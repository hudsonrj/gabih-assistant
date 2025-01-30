import React from 'react';
import { Settings, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

interface HeaderProps {
  onUpload: () => void;
  onSettings: () => void;
  onCreateAssistant: () => void;
  showUpload: boolean;
}

function getUserInitials(name: string, email: string): string {
  if (name && name !== 'Usuário') {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }
  return email.split('@')[0][0].toUpperCase();
}

export function Header({ onSettings, showUpload }: HeaderProps) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <img
              src="https://raw.githubusercontent.com/hudsonrj/imagens/main/Allied-IT-colorido.png"
              alt="Allied IT"
              className="h-8"
            />
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Gabih - Assistente Virtual Enterprise
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white font-medium">
                    {getUserInitials(user.name, user.email)}
                  </div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{user.name}</span>
                </div>

                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
                >
                  {theme === 'light' ? (
                    <Moon className="w-5 h-5" />
                  ) : (
                    <Sun className="w-5 h-5" />
                  )}
                </button>

                <button
                  onClick={onSettings}
                  className="p-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Settings className="w-5 h-5" />
                </button>

                <button
                  onClick={signOut}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}