import React, { useState } from 'react';
import { Filter, MapPin, Calendar, Info } from 'lucide-react';
import { Card, Badge, Button } from './ui/Base';
import { Complaint, Priority } from '../types/complaint';
import { format } from 'date-fns';

interface ComplaintDashboardProps {
  complaints: Complaint[];
}

export default function ComplaintDashboard({ complaints }: ComplaintDashboardProps) {
  const [filter, setFilter] = useState<Priority | 'All'>('All');

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.priority === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Filter className="w-5 h-5 text-green-600" />
          Recent Complaints
        </h2>
        <div className="flex gap-2">
          {(['All', 'High', 'Medium', 'Low'] as const).map((p) => (
            <Button 
              key={p}
              variant={filter === p ? 'primary' : 'outline'}
              onClick={() => setFilter(p)}
              className="px-3 py-1 text-xs h-8"
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {filteredComplaints.length === 0 ? (
          <Card className="p-12 text-center text-gray-500">
            No complaints found for this filter.
          </Card>
        ) : (
          filteredComplaints.map((complaint) => (
            <Card key={complaint.id} className="overflow-hidden flex flex-col md:flex-row">
              <div className="w-full md:w-48 h-48 md:h-auto relative bg-gray-100">
                <img 
                  src={complaint.imageUrl} 
                  alt={complaint.detectedType} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={
                      complaint.priority === 'High' ? 'danger' : 
                      complaint.priority === 'Medium' ? 'warning' : 'success'
                    }>
                      {complaint.priority} Priority
                    </Badge>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {complaint.createdAt ? format(complaint.createdAt.toDate(), 'MMM d, h:mm a') : 'Just now'}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 capitalize mb-1">{complaint.detectedType}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">{complaint.description}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-green-600" />
                      {complaint.areaName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Info className="w-3 h-3 text-blue-600" />
                      Score: {complaint.urgencyScore}/10
                    </span>
                  </div>
                  {complaint.explanation && (
                    <p className="text-[10px] text-gray-400 italic bg-gray-50 p-1 rounded">
                      AI: {complaint.explanation}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
