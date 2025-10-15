
import React, { useEffect, useState, useRef } from 'react';
import { GoogleMap, Marker, InfoWindow, useJsApiLoader } from '@react-google-maps/api';

export default function SmartTrafficPrototype() {
  const initialAlerts = [
    { id: 'A1', type: 'VIP Movement', severity: 'High', desc: 'VIP convoy near Palayam — expect full closure', lat: 8.4876, lon: 76.9488, timestamp: new Date(Date.now() - 1000 * 60 * 5), verified: true },
    { id: 'A2', type: 'Accident', severity: 'Medium', desc: 'Minor accident near Technopark entry — lane blockage', lat: 8.5241, lon: 76.9366, timestamp: new Date(Date.now() - 1000 * 60 * 40), verified: false },
    { id: 'A3', type: 'Road Work', severity: 'Low', desc: 'Unplanned digging on MG Road — single lane diversion', lat: 8.4829, lon: 76.9520, timestamp: new Date(Date.now() - 1000 * 60 * 120), verified: true },
  ];

  const [alerts, setAlerts] = useState(initialAlerts);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [subscription, setSubscription] = useState({ enabled: false, radiusKm: 3 });
  const [reportForm, setReportForm] = useState({ type: 'Accident', desc: '', lat: '', lon: '' });
  const feedRef = useRef(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
  });

  
  useEffect(() => {
    const id = setInterval(() => {
      const newAlert = {
        id: 'A' + Math.floor(Math.random() * 1000 + 10),
        type: ['VIP Movement', 'Procession', 'Accident', 'Road Work'][Math.floor(Math.random() * 4)],
        severity: ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)],
        desc: 'Simulated verified alert — demo only',
        lat: 8.49 + Math.random() * 0.05,
        lon: 76.94 + Math.random() * 0.05,
        timestamp: new Date(),
        verified: Math.random() > 0.3,
      };
      setAlerts(a => [newAlert, ...a].slice(0, 30));

      if (subscription.enabled) {
        console.log(`[SMS] New alert near you: ${newAlert.type} - ${newAlert.desc}`);
      }

      if (feedRef.current) feedRef.current.scrollTop = 0;
    }, 30000);
    return () => clearInterval(id);
  }, [subscription.enabled]);

  function formatTime(t) {
    const diff = Math.round((Date.now() - new Date(t)) / 60000);
    if (diff < 1) return 'just now';
    if (diff < 60) return diff + ' min ago';
    const hrs = Math.floor(diff / 60);
    return hrs + ' hr' + (hrs > 1 ? 's' : '') + ' ago';
  }

  function submitReport(e) {
    e.preventDefault();
    const r = {
      id: 'R' + Math.floor(Math.random() * 9999),
      type: reportForm.type,
      severity: 'Medium',
      desc: reportForm.desc,
      lat: parseFloat(reportForm.lat) || 8.49,
      lon: parseFloat(reportForm.lon) || 76.94,
      timestamp: new Date(),
      verified: false,
    };
    setAlerts(a => [r, ...a]);
    setReportForm({ ...reportForm, desc: '' });
    alert('Report submitted (demo). In production, it would be sent for verification.');
  }

  function postAdminAlert(ev) {
    ev.preventDefault();
    const form = ev.target;
    const newA = {
      id: 'V' + Math.floor(Math.random() * 9999),
      type: form.type.value,
      severity: form.severity.value,
      desc: form.desc.value,
      lat: parseFloat(form.lat.value) || 8.49,
      lon: parseFloat(form.lon.value) || 76.94,
      timestamp: new Date(),
      verified: true,
    };
    setAlerts(a => [newA, ...a]);
    form.reset();
    setShowAdmin(false);
  }

  if (loadError) return <div className="p-6 text-red-600">Map failed to load — check API key &amp; Google Cloud console</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 font-sans">
      <header className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Smart Traffic Alerts — Trivandrum</h1>
          <p className="text-sm text-slate-500">Real-time alerts + SMS notifications</p>
        </div>
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={() => setShowAdmin(s => !s)}>
          {showAdmin ? 'Close Admin' : 'Admin Post'}
        </button>
      </header>

      <main className="grid grid-cols-12 gap-4">
        {/* Map */}
        <section className="col-span-8">
          <div className="h-[500px] rounded-lg border overflow-hidden">
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={{ lat: 8.5241, lng: 76.9366 }}
                zoom={12}
              >
                {alerts.map(a => (
                  <Marker key={a.id} position={{ lat: a.lat, lng: a.lon }} onClick={() => setSelectedAlert(a)} />
                ))}
                {selectedAlert && (
                  <InfoWindow position={{ lat: selectedAlert.lat, lng: selectedAlert.lon }} onCloseClick={() => setSelectedAlert(null)}>
                    <div className="max-w-xs">
                      <h4 className="font-bold">{selectedAlert.type}</h4>
                      <p className="text-sm">{selectedAlert.desc}</p>
                      <span className={`inline-block px-2 py-1 mt-2 text-xs font-semibold rounded-full ${selectedAlert.severity === 'High' ? 'bg-red-500 text-white' : selectedAlert.severity === 'Medium' ? 'bg-orange-400 text-white' : 'bg-green-500 text-white'}`}>
                        {selectedAlert.severity}
                      </span>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">Loading Map...</div>
            )}
          </div>
        </section>

        {/* Feed & reporting */}
        <aside className="col-span-4 space-y-4">
          <div className="bg-white rounded-lg border p-3 h-[320px] overflow-auto" ref={feedRef}>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium">Alert Feed</div>
              <div className="text-xs text-slate-500">Newest on top</div>
            </div>
            <ul className="space-y-2">
              {alerts.map(a => (
                <li key={a.id} className={`p-2 rounded border ${a.verified ? 'bg-white' : 'bg-yellow-50'}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-semibold">{a.type} <span className="text-xs ml-2 text-slate-400">{a.verified ? 'Verified' : 'Public'}</span></div>
                      <div className="text-xs text-slate-600">{a.desc}</div>
                    </div>
                    <div className="text-right text-xs">
                      <div className={`px-2 py-1 rounded text-white text-[11px] ${a.severity === 'High' ? 'bg-red-500' : a.severity === 'Medium' ? 'bg-orange-400' : 'bg-green-500'}`}>{a.severity}</div>
                      <div className="text-slate-400 mt-1">{formatTime(a.timestamp)}</div>
                    </div>
                  </div>
                  <div className="mt-1 flex gap-2">
                    <button className="text-xs text-indigo-600 underline" onClick={() => setSelectedAlert(a)}>View on map</button>
                    <button className="text-xs text-slate-600" onClick={() => navigator.clipboard?.writeText(`Alert: ${a.type} - ${a.desc}`)}>Share</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-lg border p-3">
            <h3 className="font-medium">Report a Disruption</h3>
            <form className="mt-2 space-y-2" onSubmit={submitReport}>
              <select value={reportForm.type} onChange={e => setReportForm({ ...reportForm, type: e.target.value })} className="w-full p-2 border rounded">
                <option>Accident</option>
                <option>Road Work</option>
                <option>VIP Movement</option>
                <option>Procession</option>
              </select>
              <input value={reportForm.lat} onChange={e => setReportForm({ ...reportForm, lat: e.target.value })} placeholder="Latitude" className="w-full p-2 border rounded text-sm" />
              <input value={reportForm.lon} onChange={e => setReportForm({ ...reportForm, lon: e.target.value })} placeholder="Longitude" className="w-full p-2 border rounded text-sm" />
              <textarea value={reportForm.desc} onChange={e => setReportForm({ ...reportForm, desc: e.target.value })} placeholder="Description" className="w-full p-2 border rounded text-sm" />
              <button type="submit" className="px-3 py-1 bg-indigo-600 text-white rounded mt-2">Submit Report</button>
            </form>
          </div>

          <div className="bg-white rounded-lg border p-3">
            <h3 className="font-medium">SMS Notifications</h3>
            <div className="flex items-center justify-between mt-2">
              <div className="text-sm">Subscribe for local SMS alerts</div>
              <div className="flex items-center gap-2">
                <input type="range" min="1" max="10" value={subscription.radiusKm} onChange={e => setSubscription(s => ({ ...s, radiusKm: Number(e.target.value) }))} />
                <button className={`px-2 py-1 rounded ${subscription.enabled ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white'}`} onClick={() => setSubscription(s => ({ ...s, enabled: !s.enabled }))}>
                  {subscription.enabled ? 'Unsubscribe' : 'Subscribe'}
                </button>
              </div>
            </div>
            <div className="text-xs text-slate-500 mt-1">Radius: {subscription.radiusKm} km</div>
          </div>
        </aside>

        {/* Admin modal */}
        {showAdmin && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-[720px] border shadow-lg">
              <h3 className="text-lg font-medium mb-3">Admin — Post Verified Alert</h3>
              <form onSubmit={postAdminAlert} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <select name="type" className="col-span-1 p-2 border rounded">
                    <option>VIP Movement</option>
                    <option>Procession</option>
                    <option>Accident</option>
                    <option>Road Work</option>
                  </select>
                  <select name="severity" className="col-span-1 p-2 border rounded">
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                  <input name="lat" placeholder="Latitude" className="col-span-1 p-2 border rounded" />
                </div>
                <input name="lon" placeholder="Longitude" className="w-full p-2 border rounded" />
                <textarea name="desc" placeholder="Description" className="w-full p-2 border rounded" />
                <div className="flex justify-end gap-2">
                  <button type="button" className="px-3 py-1 border rounded" onClick={() => setShowAdmin(false)}>Cancel</button>
                  <button type="submit" className="px-3 py-1 bg-indigo-600 text-white rounded">Post Alert</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

