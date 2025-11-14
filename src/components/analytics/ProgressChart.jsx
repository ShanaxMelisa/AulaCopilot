import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ProgressChart({ data }) {
  const isDark = document.documentElement.classList.contains('dark');
  
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e2e8f0'} />
        <XAxis 
          dataKey="nombre" 
          tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
          stroke={isDark ? '#475569' : '#64748b'}
        />
        <YAxis 
          tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
          stroke={isDark ? '#475569' : '#64748b'}
          domain={[0, 100]}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: isDark ? '#1e293b' : 'white', 
            border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            borderRadius: '8px',
            color: isDark ? '#e2e8f0' : '#0f172a'
          }}
        />
        <Legend wrapperStyle={{ color: isDark ? '#e2e8f0' : '#0f172a' }} />
        <Line 
          type="monotone" 
          dataKey="progreso" 
          stroke="#8b5cf6" 
          strokeWidth={2}
          name="Progreso (%)"
          dot={{ fill: '#8b5cf6', r: 4 }}
        />
        <Line 
          type="monotone" 
          dataKey="asistencia" 
          stroke="#10b981" 
          strokeWidth={2}
          name="Asistencia (%)"
          dot={{ fill: '#10b981', r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}