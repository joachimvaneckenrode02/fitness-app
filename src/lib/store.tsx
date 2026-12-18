import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  sanitizeMeasurements,
  upsertMeasurement,
  type MeasureKey,
  type Measurement,
} from '@/lib/body';
import { getExercise } from '@/data/exercises';
import type { BackupData } from '@/lib/backup';
import { dateKey, sanitizeEntries, type LogEntry } from '@/lib/log';
import { sanitizeRoutines, type Routine } from '@/lib/routines';

const ENTRIES_KEY = 'fitness.entries.v1';
const PLAN_KEY = 'fitness.plan.v1';
const NOTES_KEY = 'fitness.notes.v1';
const BODY_KEY = 'fitness.body.v1';
const ROUTINES_KEY = 'fitness.routines.v1';

const known = (id: string) => getExercise(id) !== undefined;

/** Standaard rusttijd na een krachtset, in seconden. */
export const REST_SECONDS = 90;

type Plan = { date: string; ids: string[] };

type Store = {
  /** Pas waar zodra de opgeslagen gegevens ingelezen zijn. */
  loaded: boolean;
  entries: LogEntry[];
  /** Oefeningen van de training van vandaag, in de gekozen volgorde. */
  todayIds: string[];
  /** Eigen notitie per oefening, bijvoorbeeld de zithoogte van het toestel. */
  notes: { [exerciseId: string]: string };
  setNote: (exerciseId: string, text: string) => void;
  /** Lichaamsmaten: gewicht, vetpercentage en omtrekken. */
  measurements: Measurement[];
  /** Bewaart een meting voor vandaag; een eerdere meting van vandaag wordt vervangen. */
  addMeasurement: (type: MeasureKey, value: number) => void;
  removeMeasurement: (id: string) => void;
  /** Tijdstip (ms) waarop de rusttijd afloopt, of null als er geen timer loopt. */
  restEnd: number | null;
  startRest: (seconds: number) => void;
  stopRest: () => void;
  addEntry: (entry: Omit<LogEntry, 'id' | 'ts' | 'date'>) => void;
  /** Verwijdert een set; ze blijft kort beschikbaar om terug te zetten. */
  removeEntry: (entry: LogEntry) => void;
  /** De laatst verwijderde set, zolang "Ongedaan maken" nog kan. */
  removedEntry: LogEntry | null;
  /** Zet de laatst verwijderde set terug. */
  undoRemove: () => void;
  dismissRemoved: () => void;
  addToToday: (exerciseId: string) => void;
  /** Trainingsschema's: vaste lijsten oefeningen die je in één keer start. */
  routines: Routine[];
  /** Maakt een schema en geeft de id terug. */
  addRoutine: (name: string, exerciseIds: string[]) => string;
  updateRoutine: (id: string, change: Partial<Omit<Routine, 'id'>>) => void;
  removeRoutine: (id: string) => void;
  /** Zet alle oefeningen van een lijst in de training van vandaag. */
  addManyToToday: (exerciseIds: string[]) => void;
  /** Vervangt alle gegevens door die uit een back-up. */
  importAll: (data: BackupData) => void;
  removeFromToday: (exerciseId: string) => void;
  clearAll: () => void;
};

const StoreContext = createContext<Store | null>(null);

const save = (key: string, value: unknown) => {
  // Opslaan mag de app nooit laten crashen; bij een fout blijven de gegevens in het geheugen staan.
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
};

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [plan, setPlan] = useState<Plan>({
    date: dateKey(new Date()),
    ids: [],
  });
  const [notes, setNotes] = useState<{ [exerciseId: string]: string }>({});
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let storedEntries: LogEntry[] = [];
      let storedPlan: Plan | undefined;
      const storedNotes: { [exerciseId: string]: string } = {};
      let storedBody: Measurement[] = [];
      let storedRoutines: Routine[] = [];
      try {
        const [rawEntries, rawPlan, rawNotes, rawBody, rawRoutines] = await Promise.all([
          AsyncStorage.getItem(ENTRIES_KEY),
          AsyncStorage.getItem(PLAN_KEY),
          AsyncStorage.getItem(NOTES_KEY),
          AsyncStorage.getItem(BODY_KEY),
          AsyncStorage.getItem(ROUTINES_KEY),
        ]);
        if (rawRoutines) storedRoutines = sanitizeRoutines(JSON.parse(rawRoutines), known);
        if (rawBody) storedBody = sanitizeMeasurements(JSON.parse(rawBody));
        if (rawNotes) {
          const n = JSON.parse(rawNotes);
          if (n && typeof n === 'object' && !Array.isArray(n)) {
            for (const [k, v] of Object.entries(n)) if (typeof v === 'string') storedNotes[k] = v;
          }
        }
        if (rawEntries) storedEntries = sanitizeEntries(JSON.parse(rawEntries));
        if (rawPlan) {
          const p = JSON.parse(rawPlan);
          if (p && typeof p.date === 'string' && Array.isArray(p.ids)) {
            storedPlan = {
              date: p.date,
              ids: p.ids.filter((x: unknown) => typeof x === 'string'),
            };
          }
        }
      } catch {
        // Beschadigde opslag: start leeg in plaats van te crashen.
      }
      if (cancelled) return;
      setEntries(storedEntries);
      if (storedPlan) setPlan(storedPlan);
      setNotes(storedNotes);
      setMeasurements(storedBody);
      setRoutines(storedRoutines);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = dateKey(new Date());

  const todayIds = useMemo(() => {
    const planned = plan.date === today ? plan.ids : [];
    const logged = entries
      .filter((e) => e.date === today)
      .sort((a, b) => a.ts - b.ts)
      .map((e) => e.exerciseId);
    return [...new Set([...planned, ...logged])];
  }, [plan, entries, today]);

  const addEntry = useCallback((entry: Omit<LogEntry, 'id' | 'ts' | 'date'>) => {
    const now = new Date();
    const created = {
      ...entry,
      id: newId(),
      ts: now.getTime(),
      date: dateKey(now),
    };
    setEntries((prev) => {
      const next = [...prev, created];
      save(ENTRIES_KEY, next);
      return next;
    });
  }, []);

  const [removedEntry, setRemovedEntry] = useState<LogEntry | null>(null);

  const removeEntry = useCallback((entry: LogEntry) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== entry.id);
      save(ENTRIES_KEY, next);
      return next;
    });
    setRemovedEntry(entry);
  }, []);

  const undoRemove = useCallback(() => {
    const entry = removedEntry;
    if (!entry) return;
    setEntries((prev) => {
      if (prev.some((e) => e.id === entry.id)) return prev;
      const next = [...prev, entry].sort((x, y) => x.ts - y.ts);
      save(ENTRIES_KEY, next);
      return next;
    });
    setRemovedEntry(null);
  }, [removedEntry]);

  const dismissRemoved = useCallback(() => setRemovedEntry(null), []);

  const setNote = useCallback((exerciseId: string, text: string) => {
    setNotes((prev) => {
      const next = { ...prev, [exerciseId]: text };
      if (text.trim() === '') delete next[exerciseId];
      save(NOTES_KEY, next);
      return next;
    });
  }, []);

  const addMeasurement = useCallback((type: MeasureKey, value: number) => {
    const now = new Date();
    const created = { id: newId(), type, value, ts: now.getTime(), date: dateKey(now) };
    setMeasurements((prev) => {
      const next = upsertMeasurement(prev, created);
      save(BODY_KEY, next);
      return next;
    });
  }, []);

  const removeMeasurement = useCallback((id: string) => {
    setMeasurements((prev) => {
      const next = prev.filter((m) => m.id !== id);
      save(BODY_KEY, next);
      return next;
    });
  }, []);

  const startRest = useCallback((seconds: number) => setRestEnd(Date.now() + seconds * 1000), []);
  const stopRest = useCallback(() => setRestEnd(null), []);

  const updatePlan = useCallback((change: (ids: string[]) => string[]) => {
    setPlan((prev) => {
      const date = dateKey(new Date());
      const next = { date, ids: change(prev.date === date ? prev.ids : []) };
      save(PLAN_KEY, next);
      return next;
    });
  }, []);

  const addToToday = useCallback(
    (exerciseId: string) =>
      updatePlan((ids) => (ids.includes(exerciseId) ? ids : [...ids, exerciseId])),
    [updatePlan],
  );

  const addManyToToday = useCallback(
    (exerciseIds: string[]) =>
      updatePlan((ids) => [...ids, ...exerciseIds.filter((id) => known(id) && !ids.includes(id))]),
    [updatePlan],
  );

  const addRoutine = useCallback((name: string, exerciseIds: string[]) => {
    const id = newId();
    setRoutines((prev) => {
      const next = [...prev, { id, name, exerciseIds: [...new Set(exerciseIds)] }];
      save(ROUTINES_KEY, next);
      return next;
    });
    return id;
  }, []);

  const updateRoutine = useCallback((id: string, change: Partial<Omit<Routine, 'id'>>) => {
    setRoutines((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, ...change } : r));
      save(ROUTINES_KEY, next);
      return next;
    });
  }, []);

  const removeRoutine = useCallback((id: string) => {
    setRoutines((prev) => {
      const next = prev.filter((r) => r.id !== id);
      save(ROUTINES_KEY, next);
      return next;
    });
  }, []);

  const importAll = useCallback((data: BackupData) => {
    const plan = { date: dateKey(new Date()), ids: [] };
    setEntries(data.entries);
    setNotes(data.notes);
    setMeasurements(data.measurements);
    setRoutines(data.routines);
    setPlan(plan);
    setRestEnd(null);
    setRemovedEntry(null);
    save(ENTRIES_KEY, data.entries);
    save(NOTES_KEY, data.notes);
    save(BODY_KEY, data.measurements);
    save(ROUTINES_KEY, data.routines);
    save(PLAN_KEY, plan);
  }, []);

  const removeFromToday = useCallback(
    (exerciseId: string) => {
      updatePlan((ids) => ids.filter((id) => id !== exerciseId));
      setEntries((prev) => {
        const date = dateKey(new Date());
        const next = prev.filter((e) => !(e.exerciseId === exerciseId && e.date === date));
        if (next.length !== prev.length) save(ENTRIES_KEY, next);
        return next;
      });
    },
    [updatePlan],
  );

  const clearAll = useCallback(() => {
    setEntries([]);
    setPlan({ date: dateKey(new Date()), ids: [] });
    setNotes({});
    setMeasurements([]);
    setRoutines([]);
    setRestEnd(null);
    setRemovedEntry(null);
    AsyncStorage.multiRemove([ENTRIES_KEY, PLAN_KEY, NOTES_KEY, BODY_KEY, ROUTINES_KEY]).catch(
      () => {},
    );
  }, []);

  const value = useMemo(
    () => ({
      loaded,
      entries,
      todayIds,
      notes,
      setNote,
      measurements,
      addMeasurement,
      removeMeasurement,
      restEnd,
      startRest,
      stopRest,
      addEntry,
      removeEntry,
      removedEntry,
      undoRemove,
      dismissRemoved,
      addToToday,
      routines,
      addRoutine,
      updateRoutine,
      removeRoutine,
      addManyToToday,
      importAll,
      removeFromToday,
      clearAll,
    }),
    [
      loaded,
      entries,
      todayIds,
      notes,
      setNote,
      measurements,
      addMeasurement,
      removeMeasurement,
      restEnd,
      startRest,
      stopRest,
      addEntry,
      removeEntry,
      removedEntry,
      undoRemove,
      dismissRemoved,
      addToToday,
      routines,
      addRoutine,
      updateRoutine,
      removeRoutine,
      addManyToToday,
      importAll,
      removeFromToday,
      clearAll,
    ],
  );

  return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore(): Store {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore moet binnen StoreProvider gebruikt worden.');
  return store;
}
