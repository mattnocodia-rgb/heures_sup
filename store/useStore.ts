
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Entry, Totals, MonthlyTotal } from '../types';
import { generateEntryHash, calculateSHA256 } from '../lib/crypto';
import { startOfDay, startOfWeek, startOfMonth, isWithinInterval, endOfDay, endOfWeek, endOfMonth, parseISO, format } from 'date-fns';

interface ProveTimeState {
  entries: Entry[];
  isLoading: boolean;
  error: string | null;
  addEntry: (hours: number, attachmentFile?: File) => Promise<void>;
  validateChain: () => Promise<{ isValid: boolean; brokenAt?: string }>;
  getTotals: () => Totals;
  updateEntry: (id: string, hours: number, attachmentFile?: File) => Promise<void>;
  deleteEntry: (id: string) => void;
}

export const useStore = create<ProveTimeState>()(
  persist(
    (set, get) => ({
      entries: [],
      isLoading: false,
      error: null,

      addEntry: async (hours, attachmentFile) => {
        set({ isLoading: true });
        try {
          const { entries } = get();
          const lastEntry = entries.length > 0 ? entries[0] : null;
          const id = crypto.randomUUID();
          const now = new Date().toISOString();
          
          let attachment;
          let attachmentHash = '';
          
          if (attachmentFile) {
            const reader = new FileReader();
            const base64Data = await new Promise<string>((resolve) => {
              reader.onload = () => resolve(reader.result as string);
              reader.readAsDataURL(attachmentFile);
            });
            attachmentHash = await calculateSHA256(base64Data);
            attachment = {
              name: attachmentFile.name,
              type: attachmentFile.type,
              data: base64Data,
              hash: attachmentHash
            };
          }

          const hash = await generateEntryHash(
            id,
            now,
            now,
            hours,
            lastEntry ? lastEntry.current_hash : null,
            attachmentHash
          );

          const newEntry: Entry = {
            id,
            created_at: now,
            created_at_client: now,
            hours,
            previous_hash: lastEntry ? lastEntry.current_hash : null,
            current_hash: hash,
            is_locked: false,
            is_synced: false,
            attachment
          };

          set({ entries: [newEntry, ...entries], isLoading: false });
        } catch (err) {
          set({ error: "Erreur lors de la création de l'entrée", isLoading: false });
        }
      },

      updateEntry: async (id, hours, attachmentFile) => {
        const { entries } = get();
        const entryIndex = entries.findIndex(e => e.id === id);
        if (entryIndex === -1 || entries[entryIndex].is_locked) return;

        set({ isLoading: true });
        const updatedEntries = [...entries];
        const entry = updatedEntries[entryIndex];
        
        entry.hours = hours;

        if (attachmentFile) {
          const reader = new FileReader();
          const base64Data = await new Promise<string>((resolve) => {
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(attachmentFile);
          });
          const attachmentHash = await calculateSHA256(base64Data);
          entry.attachment = {
            name: attachmentFile.name,
            type: attachmentFile.type,
            data: base64Data,
            hash: attachmentHash
          };
        }
        
        // Recalculate hash chain from the modified entry to the newest entry
        for (let i = entryIndex; i >= 0; i--) {
            const current = updatedEntries[i];
            const previous = updatedEntries[i+1] || null;
            current.previous_hash = previous ? previous.current_hash : null;
            current.current_hash = await generateEntryHash(
                current.id,
                current.created_at,
                current.created_at_client,
                current.hours,
                current.previous_hash,
                current.attachment?.hash || ''
            );
        }

        set({ entries: updatedEntries, isLoading: false });
      },

      deleteEntry: (id) => {
          const { entries } = get();
          const entryIndex = entries.findIndex(e => e.id === id);
          if (entryIndex !== -1 && !entries[entryIndex].is_locked) {
              const updatedEntries = entries.filter(e => e.id !== id);
              set({ entries: updatedEntries });
          }
      },

      validateChain: async () => {
        const { entries } = get();
        if (entries.length === 0) return { isValid: true };

        const sorted = [...entries].reverse();
        for (let i = 0; i < sorted.length; i++) {
          const entry = sorted[i];
          const prev = i > 0 ? sorted[i - 1] : null;
          
          const expectedHash = await generateEntryHash(
            entry.id,
            entry.created_at,
            entry.created_at_client,
            entry.hours,
            prev ? prev.current_hash : null,
            entry.attachment?.hash || ''
          );

          if (expectedHash !== entry.current_hash) {
            return { isValid: false, brokenAt: entry.id };
          }
        }
        return { isValid: true };
      },

      getTotals: () => {
        const { entries } = get();
        const now = new Date();
        
        const totals = {
          daily: 0,
          weekly: 0,
          monthly: 0,
          global: 0,
          history: [] as MonthlyTotal[],
        };

        const monthlyMap = new Map<string, number>();

        entries.forEach(e => {
          const date = parseISO(e.created_at);
          const monthKey = format(date, 'yyyy-MM');
          monthlyMap.set(monthKey, (monthlyMap.get(monthKey) || 0) + e.hours);

          totals.global += e.hours;
          
          if (isWithinInterval(date, { start: startOfDay(now), end: endOfDay(now) })) {
            totals.daily += e.hours;
          }
          if (isWithinInterval(date, { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) })) {
            totals.weekly += e.hours;
          }
          if (isWithinInterval(date, { start: startOfMonth(now), end: endOfMonth(now) })) {
            totals.monthly += e.hours;
          }
        });

        totals.history = Array.from(monthlyMap.entries())
          .map(([month, total]) => ({ month, total }))
          .sort((a, b) => a.month.localeCompare(b.month));

        return totals;
      },
    }),
    {
      name: 'heures-sup-storage',
    }
  )
);
