import React from 'react';
import { AlertTriangle, Clock, CheckCircle, BarChart3 } from 'lucide-react';
import { Card } from './ui/Base';
import { Complaint } from '../types/complaint';

interface SummaryCardsProps {
  complaints: Complaint[];
}

export default function SummaryCards({ complaints }: SummaryCardsProps) {
  const total = complaints.length;
  const high = complaints.filter(c => c.priority === 'High').length;
  const medium = complaints.filter(c => c.priority === 'Medium').length;
  const low = complaints.filter(c => c.priority === 'Low').length;

  const stats = [
    { label: 'Total Complaints', value: total, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'High Priority', value: high, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Medium Priority', value: medium, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Low Priority', value: low, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-4 flex flex-col items-center justify-center text-center">
          <div className={`${stat.bg} p-2 rounded-lg mb-2`}>
            <stat.icon className={`w-6 h-6 ${stat.color}`} />
          </div>
          <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
        </Card>
      ))}
    </div>
  );
}
