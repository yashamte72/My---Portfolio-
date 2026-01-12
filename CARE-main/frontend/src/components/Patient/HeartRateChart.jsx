import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine 
} from 'recharts';

const HeartRateChart = ({ data }) => {
  // Format data for chart
  const chartData = data.map(item => ({
    ...item,
    time: new Date(item.timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }),
    fullTime: new Date(item.timestamp).toLocaleString()
  }));

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="chart-tooltip">
          <p className="tooltip-time">{data.fullTime}</p>
          <p className="tooltip-value">
            Heart Rate: <strong>{payload[0].value} bpm</strong>
          </p>
        </div>
      );
    }
    return null;
  };

  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        <div className="empty-icon">📈</div>
        <p>No heart rate data available</p>
        <small>Data will appear here once your device starts syncing</small>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          
          <XAxis 
            dataKey="time" 
            stroke="#666"
            fontSize={12}
            interval="preserveStartEnd"
          />
          
          <YAxis 
            domain={[30, 170]} 
            stroke="#666"
            fontSize={12}
            label={{ value: 'BPM', angle: -90, position: 'insideLeft' }}
          />
          
          {/* Reference lines for normal ranges */}
          <ReferenceLine y={60} stroke="#28a745" strokeDasharray="2 2" opacity={0.7} />
          <ReferenceLine y={100} stroke="#28a745" strokeDasharray="2 2" opacity={0.7} />
          <ReferenceLine y={50} stroke="#ffc107" strokeDasharray="2 2" opacity={0.7} />
          <ReferenceLine y={120} stroke="#ffc107" strokeDasharray="2 2" opacity={0.7} />
          <ReferenceLine y={40} stroke="#dc3545" strokeDasharray="2 2" opacity={0.7} />
          <ReferenceLine y={150} stroke="#dc3545" strokeDasharray="2 2" opacity={0.7} />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Line 
            type="monotone" 
            dataKey="heartRate" 
            stroke="#007bff" 
            strokeWidth={2}
            dot={{ r: 3, fill: '#007bff' }}
            activeDot={{ r: 5, fill: '#0056b3' }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
      
      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-color normal"></div>
          <span>Normal (60-100)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color warning"></div>
          <span>Warning (&lt;50, &gt;120)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color critical"></div>
          <span>Critical (&lt;40, &gt;150)</span>
        </div>
      </div>
    </div>
  );
};

export default HeartRateChart;