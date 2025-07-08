import { useRef, useLayoutEffect, useState } from "react";

export function useSyncedWidth() {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState<number | undefined>(undefined);

    useLayoutEffect(() => {
        if (!ref.current) return;
        const update = () => setWidth(ref.current?.offsetWidth);
        update();
        const ro = new window.ResizeObserver(update);
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);

    return [ref, width] as const;
}
