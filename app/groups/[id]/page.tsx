'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Item {
  id: string;
  name: string;
  quantity: number;
  weight: number;
  category: string;
  assigned_to: string | null;
  assigned_to_name: string | null;
  is_packed: number;
}

interface Group {
  id: string;
  name: string;
  destination: string | null;
  trek_date: number | null;
  max_weight: number;
}

const CATEGORIES = ['clothing', 'food', 'gear', 'first aid', 'electronics', 'other'];

export default function GroupDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const groupId = params.id as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', quantity: 1, weight: 0, category: 'gear', assigned_to: '' });
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [weightError, setWeightError] = useState<string | null>(null);
  const [overrideWeight, setOverrideWeight] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchData();
    }
  }, [status, router, groupId]);

  const fetchData = async () => {
    try {
      const [groupRes, itemsRes] = await Promise.all([
        fetch(`/api/groups/${groupId}`),
        fetch(`/api/items?group_id=${groupId}`),
      ]);
      if (groupRes.ok) setGroup(await groupRes.json());
      if (itemsRes.ok) setItems(await itemsRes.json());
    } catch (e) {}
    setLoading(false);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setWeightError(null);
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newItem, group_id: groupId, override_weight: overrideWeight }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowAddForm(false);
      setNewItem({ name: '', quantity: 1, weight: 0, category: 'gear', assigned_to: '' });
      setOverrideWeight(false);
      fetchData();
    } else if (data.would_exceed) {
      setWeightError(`Would exceed max weight (${(data.current / 1000).toFixed(2)} / ${(data.max / 1000).toFixed(1)} kg)`);
    }
  };

  const handleTogglePacked = async (itemId: string, isPacked: number) => {
    await fetch(`/api/items/${itemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_packed: isPacked ? 0 : 1 }),
    });
    fetchData();
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Delete?')) return;
    await fetch(`/api/items/${itemId}`, { method: 'DELETE' });
    fetchData();
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/groups/${groupId}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invite_code: inviteCode }),
    });
    if (res.ok) {
      setShowJoinForm(false);
      setInviteCode('');
      fetchData();
    } else {
      alert('Bad code');
    }
  };

  const filteredItems = filter === 'all' ? items : items.filter((i) => i.category === filter);
  const totalWeight = items.filter((i) => i.is_packed).reduce((s, i) => s + i.quantity * i.weight, 0);
  const pct = group ? (totalWeight / group.max_weight) * 100 : 0;
  const over = pct > 100;
  const near = pct >= 80 && pct <= 100;

  if (status === 'loading' || loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>
          <p>No access</p>
          <button onClick={() => setShowJoinForm(!showJoinForm)} className="bg-blue-600 text-white px-4 py-2 rounded">Join</button>
          {showJoinForm && (
            <form onSubmit={handleJoinGroup} className="mt-2">
              <input value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} maxLength={6} className="border px-2" />
              <button type="submit" className="ml-2 bg-green-600 text-white px-3 py-1 rounded">Join</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-600">← Back</Link>
            <h1 className="text-xl font-bold">{group.name}</h1>
          </div>
          <span className="text-sm text-gray-500">Invite: {group.id.slice(0, 6)}</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white p-6 rounded shadow mb-6 flex justify-between">
          <div>
            <h2 className="text-2xl font-bold">{group.name}</h2>
            {group.destination && <p className="text-gray-600">{group.destination}</p>}
          </div>
          <div className="text-right">
            <p className="font-semibold">{(totalWeight / 1000).toFixed(2)} / {(group.max_weight / 1000).toFixed(1)} kg</p>
            <div className="w-48 h-3 bg-gray-200 rounded mt-1">
              <div className={`h-3 rounded ${over ? 'bg-red-500' : near ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
            {over && <p className="text-red-600 text-xs">Over limit</p>}
            {near && <p className="text-yellow-600 text-xs">Near limit</p>}
          </div>
        </div>

        <div className="flex justify-between mb-4">
          <div className="flex gap-2">
            <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>All</button>
            {CATEGORIES.map((c) => (
              <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1 rounded capitalize ${filter === c ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>{c}</button>
            ))}
          </div>
          <button onClick={() => setShowAddForm(!showAddForm)} className="bg-blue-600 text-white px-4 py-2 rounded">Add Item</button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddItem} className="bg-white p-4 rounded shadow mb-4 grid grid-cols-2 gap-3">
            {weightError && <div className="col-span-2 text-red-600 text-sm">{weightError}</div>}
            <input placeholder="Name" required value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} className="border px-2 py-1" />
            <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="border px-2 py-1">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" placeholder="Qty" required value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) })} className="border px-2 py-1" />
            <input type="number" placeholder="Weight g" required value={newItem.weight} onChange={(e) => setNewItem({ ...newItem, weight: parseInt(e.target.value) })} className="border px-2 py-1" />
            <label className="col-span-2 flex items-center gap-2">
              <input type="checkbox" checked={overrideWeight} onChange={(e) => setOverrideWeight(e.target.checked)} />
              <span className="text-sm">Override weight limit</span>
            </label>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Add</button>
            <button type="button" onClick={() => { setShowAddForm(false); setWeightError(null); setOverrideWeight(false); }} className="bg-gray-300 px-4 py-2 rounded">Cancel</button>
          </form>
        )}

        {filteredItems.length === 0 ? (
          <p className="text-gray-500">No items</p>
        ) : (
          <table className="w-full bg-white rounded shadow">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2">Packed</th>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Cat</th>
                <th className="text-left p-2">Qty</th>
                <th className="text-left p-2">Weight</th>
                <th className="text-left p-2">Assigned</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id} className={item.is_packed ? 'bg-green-50' : ''}>
                  <td className="p-2"><input type="checkbox" checked={item.is_packed === 1} onChange={() => handleTogglePacked(item.id, item.is_packed)} /></td>
                  <td className="p-2">{item.name}</td>
                  <td className="p-2 capitalize">{item.category}</td>
                  <td className="p-2">{item.quantity}</td>
                  <td className="p-2">{((item.weight * item.quantity) / 1000).toFixed(2)} kg</td>
                  <td className="p-2">{item.assigned_to_name || '-'}</td>
                  <td className="p-2"><button onClick={() => handleDeleteItem(item.id)} className="text-red-600">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}
