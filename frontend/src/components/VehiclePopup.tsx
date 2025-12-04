import React from 'react';

export default function VehiclePopup({ vehicle }: { vehicle: any }) {
  if (!vehicle) return null;
  return (
    <div style={{ minWidth: 200 }}>
      <div style={{ color: '#3BA0FF', fontWeight: 700 }}>{vehicle.name || vehicle.nome}</div>
      <div className="small-muted">Placa: {vehicle.plate || vehicle.placa}</div>
      <div style={{ marginTop: 6 }}>KM: {vehicle.totalKm ?? vehicle.kmsRodados ?? '-'}</div>
      <div style={{ marginTop: 6 }}>Status: <span className="tag">{(vehicle.status || '---').toUpperCase()}</span></div>
    </div>
  );
}
