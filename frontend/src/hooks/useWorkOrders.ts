import { useCallback, useEffect, useState } from "react";
import type { WorkOrder } from "../../../shared/src/types";
import { api } from "../utils/api";

export function useWorkOrders() {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setError("");
      setOrders(await api<WorkOrder[]>("/work-orders"));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Zakázky se nepodařilo načíst.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { orders, loading, error, refresh };
}
