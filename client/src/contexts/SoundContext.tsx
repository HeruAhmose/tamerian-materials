/*
 * Sound Context — Global sound management with mute toggle
 */
import {
  createContext,
  useContext,
  useCallback,
  useState,
  useRef,
  useEffect,
} from "react";
import { soundEngine, type SoundType } from "@/lib/soundEngine";

interface SoundContextValue {
  play: (type: SoundType) => void;
  toggleMute: () => void;
  muted: boolean;
  initialized: boolean;
  pending: boolean;
}

const SoundContext = createContext<SoundContextValue>({
  play: () => {},
  toggleMute: () => false,
  muted: true,
  initialized: false,
  pending: false,
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [pending, setPending] = useState(false);
  const requestedMute = useRef(true);
  const requestEpoch = useRef(0);

  useEffect(
    () => () => {
      ++requestEpoch.current;
      requestedMute.current = true;
      soundEngine.destroy();
    },
    []
  );
  const play = useCallback((type: SoundType) => {
    soundEngine.play(type);
  }, []);

  const toggleMute = useCallback(() => {
    const target = !requestedMute.current;
    requestedMute.current = target;
    const request = ++requestEpoch.current;
    setMuted(true);
    setInitialized(false);
    setPending(!target);
    // The engine revokes synchronously before any asynchronous resume result.
    void soundEngine.setMuted(target).then(actual => {
      if (request !== requestEpoch.current) return;
      requestedMute.current = actual;
      setMuted(actual);
      setInitialized(soundEngine.initialized);
      setPending(false);
      if (!actual) soundEngine.play("click");
    });
  }, []);

  return (
    <SoundContext.Provider
      value={{ play, toggleMute, muted, initialized, pending }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
