import React from 'react';
import { FiArrowUp, FiArrowDown } from 'react-icons/fi';

const StatCard = ({ title, value, change, changeType, icon: Icon }) => {
  const isPositive = changeType === 'positive';
  const changeColor = isPositive ? 'text-green-400' : 'text-red-400';
  const ChangeIcon = isPositive ? FiArrowUp : FiArrowDown;

  return (
    <div className="bg-secondary-800 p-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {Icon && <Icon className="h-6 w-6 text-primary-500 mr-3" />}
          <h3 className="text-lg font-medium text-secondary-300">{title}</h3>
        </div>
        {change && (
          <div className={`flex items-center text-sm ${changeColor}`}>
            <ChangeIcon className="h-4 w-4" />
            <span>{change}</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-4xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
