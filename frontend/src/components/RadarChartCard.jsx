import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';

export default function RadarChartCard({ refData, susData }) {
  const keys = ['ela', 'fft', 'noise', 'exif'];
  const labels = { ela: 'ELA', fft: 'FFT', noise: 'Noise', exif: 'EXIF' };
  const chartData = keys.map((k) => ({
    subject: labels[k],
    Reference: refData?.modules?.[k]?.score ?? refData?.module_scores?.[k] ?? 0,
    Suspect: susData?.modules?.[k]?.score ?? susData?.module_scores?.[k] ?? 0,
  }));
  chartData.push({
    subject: 'Overall',
    Reference: refData?.overall_score ?? 0,
    Suspect: susData?.overall_score ?? 0,
  });

  return (
    <div className="glass p-4 h-80">
      <p className="evidence-label mb-2">SIGNAL COMPARISON</p>
      <ResponsiveContainer width="100%" height="90%">
        <RadarChart data={chartData}>
          <PolarGrid stroke="rgba(0,245,255,0.15)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#8b95a8', fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#8b95a8', fontSize: 10 }} />
          <Radar name="Reference" dataKey="Reference" stroke="#4a9eff" fill="#4a9eff" fillOpacity={0.2} />
          <Radar name="Suspect" dataKey="Suspect" stroke="#ff2d55" fill="#ff2d55" fillOpacity={0.2} />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
