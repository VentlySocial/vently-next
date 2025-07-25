"use client"

import { JsonView, allExpanded, darkStyles } from 'react-json-view-lite';
import 'react-json-view-lite/dist/index.css';


import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";

interface JsonViewerProps {
  data?: string;
}

function filterJson(obj: unknown, query: string): unknown {
  if (!query) return obj;
  if (typeof obj === "string" || typeof obj === "number" || typeof obj === "boolean") {
    return obj.toString().toLowerCase().includes(query) ? obj : undefined;
  }
  if (Array.isArray(obj)) {
    const filtered = obj
      .map(item => filterJson(item, query))
      .filter(item => item !== undefined);
    return filtered.length ? filtered : undefined;
  }
  if (typeof obj === "object" && obj !== null) {
    const entries = Object.entries(obj)
      .map(([key, value]) => {
        const filteredValue = filterJson(value, query);
        if (key.toLowerCase().includes(query) || filteredValue !== undefined)
          return [key, filteredValue !== undefined ? filteredValue : value];
        return undefined;
      })
      .filter(Boolean) as [string, unknown][];
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return undefined;
}

export function JsonViewer({ data }: JsonViewerProps) {
  const [search, setSearch] = useState("");
  const parsed = useMemo(() => {
    try {
      return JSON.parse(data || "{}");
    } catch {
      return {};
    }
  }, [data]);
  const filtered = useMemo(() => filterJson(parsed, search.trim().toLowerCase()) ?? {}, [parsed, search]);

  return (
    <div className="flex flex-col gap-4">
      <Input
        placeholder="Search JSON…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full bg-neutral-800 text-white placeholder:text-neutral-400"
        autoFocus
      />
      <JsonView data={filtered} shouldExpandNode={allExpanded} style={darkStyles} />
    </div>
  );
}