'use client';

import { useMemo, useState } from 'react';
import { PropertyCard } from '@/components/property-card';
import type { Property } from '@/lib/types';
import { formatNaira } from '@/lib/types';

export function ListingGrid({ properties, kind }: { properties: Property[]; kind: 'stay' | 'sale' }) {
  const [area, setArea] = useState('all');
  const [beds, setBeds] = useState(0);
  const [maximum, setMaximum] = useState(0);
  const [available, setAvailable] = useState(false);
  const areas = [...new Set(properties.map((property) => property.area))].sort();
  const filtered = useMemo(() => properties.filter((property) =>
    (area === 'all' || property.area === area) && property.bedrooms >= beds &&
    (!maximum || property.priceNgn <= maximum) && (!available || property.status === 'available')
  ), [properties, area, beds, maximum, available]);
  const prices = kind === 'stay' ? [100000, 150000, 200000, 300000] : [300000000, 500000000, 900000000];

  return <><div className="filters" aria-label="Filter properties">
    <label>LOCATION<select value={area} onChange={(event) => setArea(event.target.value)}><option value="all">All locations</option>{areas.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
    <label>BEDROOMS<select value={beds} onChange={(event) => setBeds(Number(event.target.value))}><option value={0}>Any bedrooms</option>{[1,2,3,4,5].map((count) => <option key={count} value={count}>{count}+ bedrooms</option>)}</select></label>
    <label>MAX PRICE<select value={maximum} onChange={(event) => setMaximum(Number(event.target.value))}><option value={0}>Any price</option>{prices.map((price) => <option key={price} value={price}>{formatNaira(price)}</option>)}</select></label>
    <label className="available-filter"><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} /> Available now</label>
  </div><div className="results-label"><span>{filtered.length} {filtered.length === 1 ? 'property' : 'properties'}</span><span>↘</span></div>
    {filtered.length ? <div className="property-grid">{filtered.map((property) => <PropertyCard key={property.id} property={property} />)}</div> : <div className="empty-state"><h2>No matches just yet.</h2><p>Try another location or a wider price range.</p><button onClick={() => { setArea('all'); setBeds(0); setMaximum(0); setAvailable(false); }}>Clear filters ↗</button></div>}
  </>;
}
