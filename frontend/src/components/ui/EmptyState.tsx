import React from 'react';
import { PackageSearch } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  title = 'Aucun résultat',
  description = 'Aucun élément ne correspond à votre recherche.',
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="text-dark-300 mb-4">
        {icon || <PackageSearch className="w-16 h-16 mx-auto" />}
      </div>
      <h3 className="text-xl font-semibold text-dark-700 mb-2">{title}</h3>
      <p className="text-dark-500 max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}
