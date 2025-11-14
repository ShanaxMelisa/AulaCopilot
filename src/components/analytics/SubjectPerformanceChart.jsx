import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function SubjectPerformanceChart({ data }) {
  const isDark = document.documentElement.classList.contains('dark');
  
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e2e8f0'} />
        <XAxis 
          dataKey="materia" 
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
        <Bar 
          dataKey="promedio" 
          fill="#3b82f6" 
          name="Promedio de Progreso (%)"
          radius={[8, 8, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}