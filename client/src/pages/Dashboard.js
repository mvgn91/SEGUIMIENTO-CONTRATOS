import React from 'react';
import StatCard from '../components/common/StatCard';
import { FiFileText, FiClock, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';

const Dashboard = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Panel de Control</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Licitaciones Activas"
          value="12"
          change="+2"
          changeType="positive"
          icon={FiFileText}
        />
        <StatCard
          title="En Proceso"
          value="5"
          change="-1"
          changeType="negative"
          icon={FiClock}
        />
        <StatCard
          title="Completadas"
          value="89"
          change="+5"
          changeType="positive"
          icon={FiCheckCircle}
        />
        <StatCard
          title="Total"
          value="106"
          icon={FiTrendingUp}
        />
      </div>
    </div>
  );
};

export default Dashboard;
