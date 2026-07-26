import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { DEFAULT_CITY_ID, nearestCity } from '@/data/cities';

export type UserLocationState = {
  cityId: string;
  ready: boolean;
  locating: boolean;
  granted: boolean;
  coords: { lat: number; lon: number } | null;
  distanceKm: number | null;
  status: string;
  refresh: () => void;
  setManualCityId: (cityId: string) => void;
};

/**
 * Foreground location only → nearest launch city.
 * Manual city picks win until the user taps “Use my location”.
 */
export function useUserLocation(): UserLocationState {
  const [cityId, setCityId] = useState(DEFAULT_CITY_ID);
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(true);
  const [granted, setGranted] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
    null,
  );
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [status, setStatus] = useState('Finding you…');
  const [tick, setTick] = useState(0);
  const manualRef = useRef(false);

  const setManualCityId = useCallback((id: string) => {
    manualRef.current = true;
    setCityId(id);
    setCoords(null);
    setDistanceKm(null);
    setStatus('Manual city');
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLocating(true);
      try {
        const current = await Location.getForegroundPermissionsAsync();
        let perm = current.status;

        if (perm !== Location.PermissionStatus.GRANTED) {
          const asked = await Location.requestForegroundPermissionsAsync();
          perm = asked.status;
        }

        if (cancelled) return;

        if (perm !== Location.PermissionStatus.GRANTED) {
          setGranted(false);
          setCoords(null);
          setDistanceKm(null);
          if (!manualRef.current) {
            setCityId(DEFAULT_CITY_ID);
            setStatus('Location off · pick a city');
          }
          return;
        }

        setGranted(true);

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;

        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords({ lat, lon });

        const match = nearestCity(lat, lon);
        if (match) {
          setDistanceKm(match.distanceKm);
          if (!manualRef.current) {
            setCityId(match.city.id);
            setStatus(
              `Near ${match.city.label} · ${Math.round(match.distanceKm)} km`,
            );
          } else {
            setStatus(`GPS on · city locked`);
          }
        } else {
          setDistanceKm(null);
          if (!manualRef.current) {
            setStatus('Outside launch cities · pick one');
          }
        }
      } catch {
        if (cancelled) return;
        setGranted(false);
        if (!manualRef.current) {
          setStatus('Location unavailable · pick a city');
        }
      } finally {
        if (!cancelled) {
          setLocating(false);
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tick]);

  return {
    cityId,
    ready,
    locating,
    granted,
    coords,
    distanceKm,
    status,
    refresh: () => {
      manualRef.current = false;
      setStatus('Finding you…');
      setTick((t) => t + 1);
    },
    setManualCityId,
  };
}
