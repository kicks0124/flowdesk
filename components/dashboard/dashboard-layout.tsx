"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { cn } from "@/lib/utils";

const PANE_A_INITIAL = 220;
const PANE_D_INITIAL = 240;
const PANE_A_MIN = 150;
const PANE_D_MIN = 150;
const PANE_B_MIN = 200;
const PANE_C_MIN = 200;
const HANDLE_WIDTH = 4;

type PaneWidths = {
  a: number;
  b: number;
  c: number;
  d: number;
};

type DashboardLayoutProps = {
  paneA: ReactNode;
  paneB?: ReactNode;
  paneC?: ReactNode;
  paneD?: ReactNode;
};

type ActiveHandle = "ab" | "bc" | "cd";

function calcInitialWidths(containerWidth: number): PaneWidths {
  const handleTotal = HANDLE_WIDTH * 3;
  const remaining = containerWidth - PANE_A_INITIAL - PANE_D_INITIAL - handleTotal;
  const b = Math.max(PANE_B_MIN, remaining / 2);
  const c = Math.max(PANE_C_MIN, remaining - b);

  return {
    a: PANE_A_INITIAL,
    b,
    c,
    d: PANE_D_INITIAL,
  };
}

function applyDragDelta(
  handle: ActiveHandle,
  startWidths: PaneWidths,
  delta: number,
): PaneWidths {
  switch (handle) {
    case "ab": {
      const pairTotal = startWidths.a + startWidths.b;
      const nextA = Math.min(
        Math.max(startWidths.a + delta, PANE_A_MIN),
        pairTotal - PANE_B_MIN,
      );
      return {
        ...startWidths,
        a: nextA,
        b: pairTotal - nextA,
      };
    }
    case "bc": {
      const pairTotal = startWidths.b + startWidths.c;
      const nextB = Math.min(
        Math.max(startWidths.b + delta, PANE_B_MIN),
        pairTotal - PANE_C_MIN,
      );
      return {
        ...startWidths,
        b: nextB,
        c: pairTotal - nextB,
      };
    }
    case "cd": {
      const pairTotal = startWidths.c + startWidths.d;
      const nextC = Math.min(
        Math.max(startWidths.c + delta, PANE_C_MIN),
        pairTotal - PANE_D_MIN,
      );
      return {
        ...startWidths,
        c: nextC,
        d: pairTotal - nextC,
      };
    }
  }
}

function ResizeHandle({
  onPointerDown,
}: {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
}) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      onPointerDown={onPointerDown}
      className={cn(
        "group relative z-10 shrink-0 cursor-col-resize touch-none",
        "bg-border/60 transition-colors hover:bg-violet-500/25 active:bg-violet-500/35",
      )}
      style={{ width: HANDLE_WIDTH }}
    >
      <div className="absolute inset-y-0 -left-1 -right-1" />
    </div>
  );
}

function Pane({
  children,
  width,
}: {
  children: ReactNode;
  width: number;
}) {
  return (
    <div
      className="h-screen shrink-0 overflow-y-auto"
      style={{ width }}
    >
      {children}
    </div>
  );
}

export function DashboardLayout({
  paneA,
  paneB,
  paneC,
  paneD,
}: DashboardLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widthsRef = useRef<PaneWidths | null>(null);
  const dragRef = useRef<{
    handle: ActiveHandle;
    startX: number;
    startWidths: PaneWidths;
  } | null>(null);

  const [widths, setWidths] = useState<PaneWidths | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const syncInitialWidths = () => {
      if (widthsRef.current) {
        return;
      }

      const next = calcInitialWidths(container.clientWidth);
      widthsRef.current = next;
      setWidths(next);
    };

    syncInitialWidths();

    const observer = new ResizeObserver(syncInitialWidths);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const startDrag = useCallback(
    (handle: ActiveHandle, event: ReactPointerEvent<HTMLDivElement>) => {
      if (!widthsRef.current) {
        return;
      }

      event.preventDefault();

      dragRef.current = {
        handle,
        startX: event.clientX,
        startWidths: { ...widthsRef.current },
      };
      setIsDragging(true);
    },
    [],
  );

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) {
        return;
      }

      const delta = event.clientX - drag.startX;
      const next = applyDragDelta(drag.handle, drag.startWidths, delta);
      widthsRef.current = next;
      setWidths(next);
    };

    const endDrag = () => {
      dragRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [isDragging]);

  if (!widths) {
    return (
      <div
        ref={containerRef}
        className="flex h-screen w-full overflow-hidden bg-background"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex h-screen w-full overflow-hidden bg-background"
    >
      <Pane width={widths.a}>{paneA}</Pane>
      <ResizeHandle onPointerDown={(event) => startDrag("ab", event)} />
      <Pane width={widths.b}>{paneB}</Pane>
      <ResizeHandle onPointerDown={(event) => startDrag("bc", event)} />
      <Pane width={widths.c}>{paneC}</Pane>
      <ResizeHandle onPointerDown={(event) => startDrag("cd", event)} />
      <Pane width={widths.d}>{paneD}</Pane>
    </div>
  );
}
