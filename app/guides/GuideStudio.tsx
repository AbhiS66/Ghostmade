"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useProject } from "../studio/useProject";

const RequestContext = createContext<(note?: string) => void>(() => {});

export function GuideStudio({ project, children }: { project: string; children: ReactNode }) {
  const [note, setNote] = useState("");
  const { start, dialogs } = useProject("website", { project: project + note });
  return <>
    <RequestContext.Provider value={(next = "") => {
      setNote(next);
      start("website");
    }}>
      {children}
    </RequestContext.Provider>
    {dialogs}
  </>;
}

export function Preview({ children, className, note }: {
  children: ReactNode; className?: string; note?: string;
}) {
  const request = useContext(RequestContext);
  return <button type="button" className={className} data-preview="" onClick={() => request(note)}>{children}</button>;
}
